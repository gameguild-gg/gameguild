using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using FluentAssertions;
using GameGuild.API.Database;
using GameGuild.API.IntegrationTests.Infrastructure;
using GameGuild.Identity.Tenants;
using GameGuild.Identity.Users;
using GameGuild.Social.Events;
using GameGuild.Social.Events.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GameGuild.API.IntegrationTests;

/// <summary>
///     Community events over the real HTTP pipeline against PostgreSQL: series, hydration,
///     proposals, votes, tally, host actions, the clock-driven pass and tenant boundaries.
/// </summary>
[Collection(ApiPostgreSqlCollection.Name)]
public sealed class CommunityEventsPostgreSqlHttpTests(ApiPostgreSqlFixture fixture)
{
    private const string Route = "/api/social/events";

    private WebApplicationFactory<Program> CreateFactory() => fixture.CreateFactory(builder =>
        // Early host setting: the option is bound while the host registers its services.
        builder.UseSetting("CommunityEvents:Enabled", "true"));

    [Fact]
    public async Task TheFeatureIsHiddenWhileItIsSwitchedOff()
    {
        var tenantId = Guid.NewGuid();
        var memberId = Guid.NewGuid();
        await SeedTenantAsync(fixture.Factory.Services, tenantId, [(memberId, "Member")]);
        using var member = fixture.CreateAuthenticatedClient(memberId, tenantId);
        using var anonymous = fixture.Factory.CreateClient();

        using var listed = await member.GetAsync($"{Route}/series");
        using var posted = await member.PostAsJsonAsync($"{Route}/series", SeriesBody("Weekly workshop", memberId));
        using var unauthenticated = await anonymous.GetAsync($"{Route}/series");
        using var otherSpelling = await anonymous.GetAsync("/API/SOCIAL/EVENTS/series");
        using var neighbour = await anonymous.GetAsync("/api/social/groups");

        listed.StatusCode.Should().Be(HttpStatusCode.NotFound);
        posted.StatusCode.Should().Be(HttpStatusCode.NotFound);
        unauthenticated.StatusCode.Should().Be(HttpStatusCode.NotFound, "the gate answers before authentication runs");
        otherSpelling.StatusCode.Should().Be(HttpStatusCode.NotFound);
        neighbour.StatusCode.Should().NotBe(HttpStatusCode.NotFound, "the gate leaves the neighbouring modules alone");
    }

    [Fact]
    public async Task RequestsNeedAuthenticationAndCreatingASeriesNeedsATenantAdministrator()
    {
        using var factory = CreateFactory();
        var tenantId = Guid.NewGuid();
        var memberId = Guid.NewGuid();
        var adminId = Guid.NewGuid();
        var hostId = Guid.NewGuid();
        await SeedTenantAsync(factory.Services, tenantId, [(memberId, "Member"), (adminId, "TenantAdmin"), (hostId, "Member")]);
        using var anonymous = factory.CreateClient();
        using var member = MemberClient(factory, memberId, tenantId);
        using var admin = MemberClient(factory, adminId, tenantId);

        using var unauthenticated = await anonymous.GetAsync($"{Route}/series");
        using var refused = await member.PostAsJsonAsync($"{Route}/series", SeriesBody("Weekly workshop", hostId));
        using var invalid = await admin.PostAsJsonAsync($"{Route}/series",
            new { title = "Weekly workshop", hostUserId = hostId, timeZoneId = "Mars/Olympus_Mons", firstStartsAtUtc = DateTime.UtcNow.AddDays(8), daysOfWeek = new[] { "Wednesday" } });
        using var created = await admin.PostAsJsonAsync($"{Route}/series", SeriesBody("Weekly workshop", hostId));

        unauthenticated.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        refused.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        invalid.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        using var errors = JsonDocument.Parse(await invalid.Content.ReadAsStringAsync());
        errors.RootElement.GetProperty("errors").EnumerateArray()
            .Should().Contain(error => error.GetProperty("property").GetString() == "TimeZoneId");
        created.StatusCode.Should().Be(HttpStatusCode.Created);
    }

    [Fact]
    public async Task ASeriesGeneratesItsWeeksAndTakesProposalsInTheWindow()
    {
        using var factory = CreateFactory();
        var cast = await SeedCastAsync(factory.Services);
        using var admin = MemberClient(factory, cast.AdminId, cast.TenantId);
        using var host = MemberClient(factory, cast.HostId, cast.TenantId);
        using var alice = MemberClient(factory, cast.AliceId, cast.TenantId);
        using var bob = MemberClient(factory, cast.BobId, cast.TenantId);

        using var created = await admin.PostAsJsonAsync($"{Route}/series", SeriesBody("Weekly workshop", cast.HostId, daysAhead: 8));
        created.StatusCode.Should().Be(HttpStatusCode.Created);
        var series = await created.Content.ReadFromJsonAsync<JsonElement>();
        var seriesId = series.GetProperty("id").GetGuid();
        series.GetProperty("status").GetString().Should().Be("Draft");
        series.GetProperty("slug").GetString().Should().Be("weekly-workshop");
        series.GetProperty("tenantId").GetGuid().Should().Be(cast.TenantId);
        series.GetProperty("hostUserId").GetGuid().Should().Be(cast.HostId, "the administrator names the member who runs the series");
        var firstStart = series.GetProperty("firstStartsAtUtc").GetDateTime();

        using var memberList = await alice.GetAsync($"{Route}/series");
        using var adminList = await admin.GetAsync($"{Route}/series?includeDrafts=true");
        (await memberList.Content.ReadFromJsonAsync<JsonElement>()).GetArrayLength().Should().Be(0, "drafts stay out of the member listing");
        (await adminList.Content.ReadFromJsonAsync<JsonElement>()).GetArrayLength().Should().Be(1);
        (await (await alice.GetAsync($"{Route}/series/{seriesId}/occurrences")).Content.ReadFromJsonAsync<JsonElement>())
            .GetArrayLength().Should().Be(0, "nothing is generated before publication");

        using var refusedPublish = await alice.PostAsJsonAsync($"{Route}/series/{seriesId}/status", new { status = "Published" });
        using var published = await host.PostAsJsonAsync($"{Route}/series/{seriesId}/status", new { status = "Published" });
        refusedPublish.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        published.StatusCode.Should().Be(HttpStatusCode.OK);
        (await published.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("status").GetString().Should().Be("Published");

        using var occurrencesResponse = await alice.GetAsync($"{Route}/series/{seriesId}/occurrences");
        occurrencesResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var occurrences = await occurrencesResponse.Content.ReadFromJsonAsync<JsonElement>();
        // The first week starts eight days from today at 19:00. The horizon reaches eight weeks
        // from now, so that week is the first of seven; the eighth starts a day too late.
        occurrences.GetArrayLength().Should().Be(7);
        occurrences.EnumerateArray().Select(occurrence => occurrence.GetProperty("occurrenceNo").GetInt32()).Should().Equal(Enumerable.Range(1, 7));
        occurrences.EnumerateArray().Should().OnlyContain(occurrence =>
            occurrence.GetProperty("choiceCycleId").GetGuid() != Guid.Empty
            && occurrence.GetProperty("choiceCycleStatus").GetString() == "Open"
            && occurrence.GetProperty("status").GetString() == "Scheduled"
            && occurrence.GetProperty("title").ValueKind == JsonValueKind.Null);
        occurrences[0].GetProperty("startsAtUtc").GetDateTime().Should().Be(firstStart);

        using var currentResponse = await bob.GetAsync($"{Route}/series/{seriesId}/cycle/current");
        currentResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var current = await currentResponse.Content.ReadFromJsonAsync<JsonElement>();
        current.GetProperty("status").GetString().Should().Be("Open");
        current.GetProperty("occurrenceId").GetGuid().Should().Be(occurrences[0].GetProperty("id").GetGuid());
        current.GetProperty("occurrenceStartsAtUtc").GetDateTime().Should().Be(firstStart);
        current.GetProperty("proposalsOpenAt").GetDateTime().Should().Be(firstStart.AddDays(-10));
        current.GetProperty("votingOpensAt").GetDateTime().Should().Be(firstStart.AddDays(-7));
        current.GetProperty("votingClosesAt").GetDateTime().Should().Be(firstStart.AddHours(-72));
        var cycleId = current.GetProperty("id").GetGuid();

        using var aliceProposal = await alice.PostAsJsonAsync($"{Route}/cycles/{cycleId}/proposals",
            new { title = "Intro to shaders", description = "Bring a laptop.", format = "talk", estimatedMinutes = 45 });
        using var aliceSecond = await alice.PostAsJsonAsync($"{Route}/cycles/{cycleId}/proposals", new { title = "Second option" });
        using var bobProposal = await bob.PostAsJsonAsync($"{Route}/cycles/{cycleId}/proposals", new { title = "Lighting basics" });
        using var tooLong = await bob.PostAsJsonAsync($"{Route}/cycles/{cycleId}/proposals", new { title = new string('a', 161) });
        using var earlyVote = await alice.PutAsJsonAsync($"{Route}/cycles/{cycleId}/votes", new { proposalId = Guid.NewGuid() });
        using var missingCycle = await alice.PostAsJsonAsync($"{Route}/cycles/{Guid.NewGuid()}/proposals", new { title = "Nowhere" });

        aliceProposal.StatusCode.Should().Be(HttpStatusCode.Created);
        var proposal = await aliceProposal.Content.ReadFromJsonAsync<JsonElement>();
        proposal.GetProperty("authorUserId").GetGuid().Should().Be(cast.AliceId);
        proposal.GetProperty("status").GetString().Should().Be("Active");
        proposal.GetProperty("voteCount").GetInt32().Should().Be(0);
        proposal.GetProperty("isMine").GetBoolean().Should().BeTrue();
        aliceSecond.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity, "a member keeps one proposal per week");
        bobProposal.StatusCode.Should().Be(HttpStatusCode.Created);
        tooLong.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        earlyVote.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity, "voting has not opened yet");
        missingCycle.StatusCode.Should().Be(HttpStatusCode.NotFound);

        using var tallyResponse = await bob.GetAsync($"{Route}/series/{seriesId}/cycle/current");
        var tally = await tallyResponse.Content.ReadFromJsonAsync<JsonElement>();
        tally.GetProperty("status").GetString().Should().Be("Open");
        tally.GetProperty("voteCount").GetInt32().Should().Be(0);
        tally.GetProperty("viewerVoteProposalId").ValueKind.Should().Be(JsonValueKind.Null);
        tally.GetProperty("proposals").EnumerateArray().Select(item => (
                Title: item.GetProperty("title").GetString()!,
                Mine: item.GetProperty("isMine").GetBoolean(),
                Votes: item.GetProperty("voteCount").GetInt32()))
            .Should().BeEquivalentTo(new[]
            {
                (Title: "Intro to shaders", Mine: false, Votes: 0),
                (Title: "Lighting basics", Mine: true, Votes: 0)
            });

        using var strangerResolve = await alice.PostAsync($"{Route}/cycles/{cycleId}/resolve", null);
        using var strangerVoid = await alice.PostAsJsonAsync($"{Route}/cycles/{cycleId}/void", new { reason = "Not mine to decide." });
        strangerResolve.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        strangerVoid.StatusCode.Should().Be(HttpStatusCode.Forbidden);

        using var paused = await admin.PostAsJsonAsync($"{Route}/series/{seriesId}/status", new { status = "Paused" });
        using var whilePaused = await bob.PostAsJsonAsync($"{Route}/cycles/{cycleId}/proposals", new { title = "While paused" });
        using var resumed = await host.PostAsJsonAsync($"{Route}/series/{seriesId}/status", new { status = "Published" });
        paused.StatusCode.Should().Be(HttpStatusCode.OK);
        whilePaused.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity, "a paused series takes no proposals");
        resumed.StatusCode.Should().Be(HttpStatusCode.OK);

        await using var scope = factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        (await db.Set<EventProposal>().CountAsync(item => item.CycleId == cycleId)).Should().Be(2);
        (await db.Set<EventOccurrence>().CountAsync(item => item.SeriesId == seriesId)).Should().Be(7);
        (await db.Set<ChoiceCycle>().CountAsync(item => item.SeriesId == seriesId)).Should().Be(7);
        (await db.Set<EventProposal>().Where(item => item.CycleId == cycleId).AllAsync(item => item.TenantId == cast.TenantId)).Should().BeTrue();
    }

    [Fact]
    public async Task VotesCountEachMemberOnceAndTheHostClosesTheWeekEarly()
    {
        using var factory = CreateFactory();
        var cast = await SeedCastAsync(factory.Services);
        using var admin = MemberClient(factory, cast.AdminId, cast.TenantId);
        using var host = MemberClient(factory, cast.HostId, cast.TenantId);
        using var alice = MemberClient(factory, cast.AliceId, cast.TenantId);
        using var bob = MemberClient(factory, cast.BobId, cast.TenantId);

        // The week starts in five days: proposals are closed and voting is open now.
        var seriesId = await CreatePublishedSeriesAsync(admin, host, "Voting week", cast.HostId, daysAhead: 5);
        var seeded = await SeedProposalsAsync(factory.Services, seriesId, cast.AliceId, "Most wanted", cast.BobId, "Second option");

        using var beforeVoting = await alice.GetAsync($"{Route}/series/{seriesId}/cycle/current");
        var cycleId = seeded.CycleId;
        (await beforeVoting.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("status").GetString().Should().Be("Voting", "the read moves the phase once the window was reached");

        using var aliceVotes = await alice.PutAsJsonAsync($"{Route}/cycles/{cycleId}/votes", new { proposalId = seeded.FirstId });
        using var bobVotes = await bob.PutAsJsonAsync($"{Route}/cycles/{cycleId}/votes", new { proposalId = seeded.SecondId });
        using var bobChanges = await bob.PutAsJsonAsync($"{Route}/cycles/{cycleId}/votes", new { proposalId = seeded.FirstId });
        using var unknownOption = await alice.PutAsJsonAsync($"{Route}/cycles/{cycleId}/votes", new { proposalId = Guid.NewGuid() });
        using var lateProposal = await bob.PostAsJsonAsync($"{Route}/cycles/{cycleId}/proposals", new { title = "Too late" });

        aliceVotes.StatusCode.Should().Be(HttpStatusCode.OK);
        var firstVote = await aliceVotes.Content.ReadFromJsonAsync<JsonElement>();
        firstVote.GetProperty("proposalId").GetGuid().Should().Be(seeded.FirstId);
        bobVotes.StatusCode.Should().Be(HttpStatusCode.OK);
        var bobFirst = await bobVotes.Content.ReadFromJsonAsync<JsonElement>();
        bobChanges.StatusCode.Should().Be(HttpStatusCode.OK);
        (await bobChanges.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid().Should().Be(bobFirst.GetProperty("id").GetGuid(), "changing a choice rewrites the member's row");
        unknownOption.StatusCode.Should().Be(HttpStatusCode.NotFound);
        lateProposal.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity);

        using var tallyResponse = await alice.GetAsync($"{Route}/cycles/{cycleId}");
        var tally = await tallyResponse.Content.ReadFromJsonAsync<JsonElement>();
        tally.GetProperty("status").GetString().Should().Be("Voting");
        tally.GetProperty("voteCount").GetInt32().Should().Be(2);
        tally.GetProperty("viewerVoteProposalId").GetGuid().Should().Be(seeded.FirstId);
        tally.GetProperty("proposals").EnumerateArray().Select(item => (Id: item.GetProperty("id").GetGuid(), Votes: item.GetProperty("voteCount").GetInt32(), Mine: item.GetProperty("isMine").GetBoolean()))
            .Should().Equal((seeded.FirstId, 2, true), (seeded.SecondId, 0, false));

        using var resolved = await host.PostAsync($"{Route}/cycles/{cycleId}/resolve", null);
        using var again = await host.PostAsync($"{Route}/cycles/{cycleId}/resolve", null);
        using var lateVote = await alice.PutAsJsonAsync($"{Route}/cycles/{cycleId}/votes", new { proposalId = seeded.SecondId });
        resolved.StatusCode.Should().Be(HttpStatusCode.OK);
        var decided = await resolved.Content.ReadFromJsonAsync<JsonElement>();
        decided.GetProperty("status").GetString().Should().Be("Adopted");
        decided.GetProperty("winningProposalId").GetGuid().Should().Be(seeded.FirstId);
        decided.GetProperty("resolutionNote").GetString().Should().StartWith("Closed early by the host.");
        again.StatusCode.Should().Be(HttpStatusCode.OK, "resolving a decided week answers the decision it already has");
        lateVote.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity);

        using var occurrencesResponse = await alice.GetAsync($"{Route}/series/{seriesId}/occurrences");
        var occurrences = await occurrencesResponse.Content.ReadFromJsonAsync<JsonElement>();
        occurrences[0].GetProperty("title").GetString().Should().Be("Most wanted", "the winning option becomes the week's content");
        occurrences[0].GetProperty("adoptedProposalId").GetGuid().Should().Be(seeded.FirstId);
        occurrences[0].GetProperty("choiceCycleStatus").GetString().Should().Be("Adopted");
        occurrences[1].GetProperty("choiceCycleStatus").GetString().Should().Be("Open");

        using var decidedCycle = await alice.GetAsync($"{Route}/cycles/{cycleId}");
        (await decidedCycle.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("proposals").EnumerateArray()
            .Select(item => (Id: item.GetProperty("id").GetGuid(), Status: item.GetProperty("status").GetString()))
            .Should().Equal((seeded.FirstId, "Won"), (seeded.SecondId, "Lost"));

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            (await db.Set<ProposalVote>().CountAsync(vote => vote.CycleId == cycleId)).Should().Be(2);
        }

        // A week the host gives up on keeps the series title and ends every option.
        var voidedId = await CreatePublishedSeriesAsync(admin, host, "Void week", cast.HostId, daysAhead: 5);
        var voided = await SeedProposalsAsync(factory.Services, voidedId, cast.AliceId, "First", cast.BobId, "Second");
        using var voidedResponse = await host.PostAsJsonAsync($"{Route}/cycles/{voided.CycleId}/void", new { reason = "The options did not fit the week." });
        using var voidAgain = await host.PostAsJsonAsync($"{Route}/cycles/{voided.CycleId}/void", new { reason = "Once more." });
        using var blankReason = await host.PostAsJsonAsync($"{Route}/cycles/{voided.CycleId}/void", new { reason = "   " });
        voidedResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var voidedCycle = await voidedResponse.Content.ReadFromJsonAsync<JsonElement>();
        voidedCycle.GetProperty("status").GetString().Should().Be("Void");
        voidedCycle.GetProperty("resolutionNote").GetString().Should().Be("The options did not fit the week.");
        voidedCycle.GetProperty("winningProposalId").ValueKind.Should().Be(JsonValueKind.Null);
        // A repeated void is idempotent, exactly like a repeated resolve: the
        // caller gets the cast as it already is instead of a state error.
        voidAgain.StatusCode.Should().Be(HttpStatusCode.OK);
        (await voidAgain.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("status").GetString().Should().Be("Void");
        blankReason.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        using var voidedOccurrences = await alice.GetAsync($"{Route}/series/{voidedId}/occurrences");
        var kept = (await voidedOccurrences.Content.ReadFromJsonAsync<JsonElement>())[0];
        kept.GetProperty("title").ValueKind.Should().Be(JsonValueKind.Null);
        kept.GetProperty("status").GetString().Should().Be("Scheduled", "a void cast never cancels the week");
    }

    [Fact]
    public async Task TwoSimultaneousFirstVotesOfOneMemberLeaveASingleRow()
    {
        using var factory = CreateFactory();
        var cast = await SeedCastAsync(factory.Services);
        using var admin = MemberClient(factory, cast.AdminId, cast.TenantId);
        using var host = MemberClient(factory, cast.HostId, cast.TenantId);
        using var alice = MemberClient(factory, cast.AliceId, cast.TenantId);

        var seriesId = await CreatePublishedSeriesAsync(admin, host, "Race week", cast.HostId, daysAhead: 5);
        var seeded = await SeedProposalsAsync(factory.Services, seriesId, cast.AliceId, "First", cast.BobId, "Second");

        var votes = await Task.WhenAll(
            alice.PutAsJsonAsync($"{Route}/cycles/{seeded.CycleId}/votes", new { proposalId = seeded.FirstId }),
            alice.PutAsJsonAsync($"{Route}/cycles/{seeded.CycleId}/votes", new { proposalId = seeded.SecondId }));

        // Either both upsert to the same row or the loser answers a conflict; never two rows and never a 500.
        votes.Select(vote => vote.StatusCode).Should().OnlyContain(status => status == HttpStatusCode.OK || status == HttpStatusCode.Conflict);
        votes.Should().Contain(vote => vote.IsSuccessStatusCode);
        foreach (var vote in votes)
        {
            vote.Dispose();
        }

        await using var scope = factory.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var rows = await db.Set<ProposalVote>().AsNoTracking().Where(vote => vote.CycleId == seeded.CycleId).ToListAsync();
        rows.Should().ContainSingle().Which.UserId.Should().Be(cast.AliceId);
    }

    [Fact]
    public async Task TheClockPassDecidesClosedWeeksAndConcludingCancelsTheRest()
    {
        using var factory = CreateFactory();
        var cast = await SeedCastAsync(factory.Services);
        using var admin = MemberClient(factory, cast.AdminId, cast.TenantId);
        using var host = MemberClient(factory, cast.HostId, cast.TenantId);
        using var alice = MemberClient(factory, cast.AliceId, cast.TenantId);

        // Weeks that start in two days: their voting closed yesterday.
        var adoptedId = await CreatePublishedSeriesAsync(admin, host, "Adopted week", cast.HostId, daysAhead: 2);
        var adopted = await SeedProposalsAsync(factory.Services, adoptedId, cast.AliceId, "Most wanted", cast.BobId, "Less wanted");
        await SeedVotesAsync(factory.Services, adopted.CycleId, (cast.AliceId, adopted.FirstId), (cast.BobId, adopted.FirstId), (cast.HostId, adopted.SecondId));

        var thinId = await CreatePublishedSeriesAsync(admin, host, "Thin week", cast.HostId, daysAhead: 2);
        var thin = await SeedProposalsAsync(factory.Services, thinId, cast.AliceId, "Only option", cast.BobId, "Other option");
        await ThinOutAsync(factory.Services, thin.SecondId);
        await SeedVotesAsync(factory.Services, thin.CycleId, (cast.AliceId, thin.FirstId));

        var silentId = await CreatePublishedSeriesAsync(admin, host, "Silent week", cast.HostId, daysAhead: 2);
        var silent = await SeedProposalsAsync(factory.Services, silentId, cast.AliceId, "First", cast.BobId, "Second");

        var processed = await RunWorkerPassAsync(factory);

        processed.Should().BeGreaterThanOrEqualTo(3);
        var adoptedCycle = await ReadAsync(alice, $"{Route}/cycles/{adopted.CycleId}");
        adoptedCycle.GetProperty("status").GetString().Should().Be("Adopted");
        adoptedCycle.GetProperty("winningProposalId").GetGuid().Should().Be(adopted.FirstId);
        adoptedCycle.GetProperty("resolutionNote").GetString().Should().Be("2 vote(s) for the winning proposal.");
        var thinCycle = await ReadAsync(alice, $"{Route}/cycles/{thin.CycleId}");
        thinCycle.GetProperty("status").GetString().Should().Be("Void");
        thinCycle.GetProperty("resolutionNote").GetString().Should().Be("Below the minimum of 2 proposals.");
        var silentCycle = await ReadAsync(alice, $"{Route}/cycles/{silent.CycleId}");
        silentCycle.GetProperty("status").GetString().Should().Be("Void");
        silentCycle.GetProperty("resolutionNote").GetString().Should().Be("No votes were cast.");

        using var adoptedOccurrences = await alice.GetAsync($"{Route}/series/{adoptedId}/occurrences");
        var week = (await adoptedOccurrences.Content.ReadFromJsonAsync<JsonElement>())[0];
        week.GetProperty("title").GetString().Should().Be("Most wanted");
        using var thinOccurrences = await alice.GetAsync($"{Route}/series/{thinId}/occurrences");
        (await thinOccurrences.Content.ReadFromJsonAsync<JsonElement>())[0].GetProperty("title").ValueKind.Should().Be(JsonValueKind.Null);

        using var concluded = await host.PostAsJsonAsync($"{Route}/series/{adoptedId}/status", new { status = "Concluded" });
        concluded.StatusCode.Should().Be(HttpStatusCode.OK);
        using var afterConclude = await alice.GetAsync($"{Route}/series/{adoptedId}/occurrences");
        var remaining = await afterConclude.Content.ReadFromJsonAsync<JsonElement>();
        remaining.EnumerateArray().Should().OnlyContain(occurrence =>
            occurrence.GetProperty("status").GetString() == "Cancelled"
            && occurrence.GetProperty("cancellationReason").GetString() == "The series concluded.");
        remaining[0].GetProperty("choiceCycleStatus").GetString().Should().Be("Adopted", "the decision of a decided week is kept as history");
        remaining.EnumerateArray().Skip(1).Should().OnlyContain(occurrence => occurrence.GetProperty("choiceCycleStatus").GetString() == "Cancelled");
        using var pausedAfter = await host.PostAsJsonAsync($"{Route}/series/{adoptedId}/status", new { status = "Paused" });
        pausedAfter.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity, "a concluded series cannot be paused");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var cycle = await db.Set<ChoiceCycle>().AsNoTracking().SingleAsync(item => item.Id == adopted.CycleId);
            cycle.Status.Should().Be(ChoiceCycleStatus.Adopted);
        }
    }

    [Fact]
    public async Task CancellingAWeekEndsItsCast()
    {
        using var factory = CreateFactory();
        var cast = await SeedCastAsync(factory.Services);
        using var admin = MemberClient(factory, cast.AdminId, cast.TenantId);
        using var host = MemberClient(factory, cast.HostId, cast.TenantId);
        using var alice = MemberClient(factory, cast.AliceId, cast.TenantId);

        var seriesId = await CreatePublishedSeriesAsync(admin, host, "Cancelled week", cast.HostId, daysAhead: 8);
        var current = await ReadAsync(alice, $"{Route}/series/{seriesId}/cycle/current");
        var weekId = current.GetProperty("occurrenceId").GetGuid();
        using var stranger = await alice.PostAsJsonAsync($"{Route}/occurrences/{weekId}/cancel", new { reason = "Not mine." });
        using var cancelled = await host.PostAsJsonAsync($"{Route}/occurrences/{weekId}/cancel", new { reason = "Host is away." });
        using var twice = await host.PostAsJsonAsync($"{Route}/occurrences/{weekId}/cancel", new { reason = "Again." });

        stranger.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        cancelled.StatusCode.Should().Be(HttpStatusCode.OK);
        var week = await cancelled.Content.ReadFromJsonAsync<JsonElement>();
        week.GetProperty("status").GetString().Should().Be("Cancelled");
        week.GetProperty("cancellationReason").GetString().Should().Be("Host is away.");
        twice.StatusCode.Should().Be(HttpStatusCode.UnprocessableEntity, "the week is already cancelled");

        using var cycleResponse = await alice.GetAsync($"{Route}/cycles/{current.GetProperty("id").GetGuid()}");
        (await cycleResponse.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("status").GetString().Should().Be("Cancelled");
        using var next = await alice.GetAsync($"{Route}/series/{seriesId}/cycle/current");
        next.StatusCode.Should().Be(HttpStatusCode.OK);
        (await next.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid().Should().NotBe(current.GetProperty("id").GetGuid(), "the cast moves to the following week");
    }

    [Fact]
    public async Task IdentifiersOfAnotherTenantAnswerNotFound()
    {
        using var factory = CreateFactory();
        var cast = await SeedCastAsync(factory.Services);
        var outsiderTenant = Guid.NewGuid();
        var outsiderId = Guid.NewGuid();
        await SeedTenantAsync(factory.Services, outsiderTenant, [(outsiderId, "TenantAdmin")]);
        using var admin = MemberClient(factory, cast.AdminId, cast.TenantId);
        using var host = MemberClient(factory, cast.HostId, cast.TenantId);
        using var outsider = MemberClient(factory, outsiderId, outsiderTenant);

        var seriesId = await CreatePublishedSeriesAsync(admin, host, "Private week", cast.HostId, daysAhead: 5);
        var seeded = await SeedProposalsAsync(factory.Services, seriesId, cast.AliceId, "First", cast.BobId, "Second");

        using var series = await outsider.GetAsync($"{Route}/series/{seriesId}");
        using var occurrences = await outsider.GetAsync($"{Route}/series/{seriesId}/occurrences");
        using var current = await outsider.GetAsync($"{Route}/series/{seriesId}/cycle/current");
        using var cycle = await outsider.GetAsync($"{Route}/cycles/{seeded.CycleId}");
        using var vote = await outsider.PutAsJsonAsync($"{Route}/cycles/{seeded.CycleId}/votes", new { proposalId = seeded.FirstId });
        using var status = await outsider.PostAsJsonAsync($"{Route}/series/{seriesId}/status", new { status = "Concluded" });
        using var cancel = await outsider.PostAsJsonAsync($"{Route}/occurrences/{seeded.OccurrenceId}/cancel", new { reason = "Not mine." });
        using var listed = await outsider.GetAsync($"{Route}/series");
        var visible = await listed.Content.ReadFromJsonAsync<JsonElement>();

        series.StatusCode.Should().Be(HttpStatusCode.NotFound);
        occurrences.StatusCode.Should().Be(HttpStatusCode.NotFound);
        current.StatusCode.Should().Be(HttpStatusCode.NotFound);
        cycle.StatusCode.Should().Be(HttpStatusCode.NotFound);
        vote.StatusCode.Should().Be(HttpStatusCode.NotFound);
        status.StatusCode.Should().Be(HttpStatusCode.NotFound);
        cancel.StatusCode.Should().Be(HttpStatusCode.NotFound);
        visible.GetArrayLength().Should().Be(0);
    }

    private static object SeriesBody(string title, Guid hostUserId, int daysAhead = 14)
    {
        var firstStart = DateTime.UtcNow.Date.AddDays(daysAhead).AddHours(19);
        return new
        {
            title,
            timeZoneId = "UTC",
            firstStartsAtUtc = firstStart,
            daysOfWeek = new[] { firstStart.DayOfWeek.ToString() },
            hostUserId
        };
    }

    private static HttpClient MemberClient(WebApplicationFactory<Program> factory, Guid userId, Guid tenantId)
    {
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(ApiPostgreSqlTestAuthHandler.SchemeName, "authenticated");
        client.DefaultRequestHeaders.Add(ApiPostgreSqlTestAuthHandler.UserIdHeader, userId.ToString());
        client.DefaultRequestHeaders.Add(ApiPostgreSqlTestAuthHandler.TenantIdHeader, tenantId.ToString());
        client.DefaultRequestHeaders.Add("X-Tenant-Id", tenantId.ToString());
        return client;
    }

    private static async Task<JsonElement> ReadAsync(HttpClient client, string url)
    {
        using var response = await client.GetAsync(url);
        response.StatusCode.Should().Be(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        return await response.Content.ReadFromJsonAsync<JsonElement>();
    }

    private sealed record Cast(Guid TenantId, Guid AdminId, Guid HostId, Guid AliceId, Guid BobId);

    private sealed record SeededCast(Guid CycleId, Guid OccurrenceId, Guid FirstId, Guid SecondId);

    private static async Task<Cast> SeedCastAsync(IServiceProvider services)
    {
        var cast = new Cast(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid());
        await SeedTenantAsync(
            services,
            cast.TenantId,
            [
                (cast.AdminId, "TenantAdmin"),
                (cast.HostId, "Member"),
                (cast.AliceId, "Member"),
                (cast.BobId, "Member")
            ]);
        return cast;
    }

    private static async Task SeedTenantAsync(IServiceProvider services, Guid tenantId, (Guid UserId, string Role)[] members)
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var marker = tenantId.ToString("N");
        db.Set<Tenant>().Add(new Tenant
        {
            Id = tenantId,
            Name = "Community events tenant " + marker,
            Slug = "community-events-" + marker,
            AdminEmail = $"admin-{marker}@community-events.test",
            IsActive = true
        });
        db.Set<User>().AddRange(members.Select(member =>
        {
            var user = User.CreateOAuthUser($"events-{member.UserId:N}@community-events.test", $"Events member {member.UserId:N}");
            user.Id = member.UserId;
            return user;
        }));
        db.Set<TenantMember>().AddRange(members.Select(member => new TenantMember
        {
            Id = Guid.NewGuid(),
            TenantId = tenantId,
            UserId = member.UserId,
            Role = member.Role,
            IsActive = true
        }));
        await db.SaveChangesAsync();
    }

    private static async Task<Guid> CreatePublishedSeriesAsync(HttpClient admin, HttpClient host, string title, Guid hostUserId, int daysAhead)
    {
        using var created = await admin.PostAsJsonAsync($"{Route}/series", SeriesBody(title, hostUserId, daysAhead));
        created.StatusCode.Should().Be(HttpStatusCode.Created, await created.Content.ReadAsStringAsync());
        var seriesId = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
        using var published = await host.PostAsJsonAsync($"{Route}/series/{seriesId}/status", new { status = "Published" });
        published.StatusCode.Should().Be(HttpStatusCode.OK, await published.Content.ReadAsStringAsync());
        return seriesId;
    }

    private static async Task<SeededCast> SeedProposalsAsync(
        IServiceProvider services, Guid seriesId, Guid firstAuthor, string firstTitle, Guid secondAuthor, string secondTitle)
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var occurrence = await db.Set<EventOccurrence>().Where(item => item.SeriesId == seriesId).OrderBy(item => item.StartsAtUtc).FirstAsync();
        var cycle = await db.Set<ChoiceCycle>().SingleAsync(item => item.OccurrenceId == occurrence.Id);
        var first = EventProposal.Create(cycle, firstAuthor, firstTitle);
        var second = EventProposal.Create(cycle, secondAuthor, secondTitle);
        db.Set<EventProposal>().AddRange(first, second);
        await db.SaveChangesAsync();
        return new SeededCast(cycle.Id, occurrence.Id, first.Id, second.Id);
    }

    private static async Task SeedVotesAsync(IServiceProvider services, Guid cycleId, params (Guid MemberId, Guid ProposalId)[] votes)
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var cycle = await db.Set<ChoiceCycle>().SingleAsync(item => item.Id == cycleId);
        db.Set<ProposalVote>().AddRange(votes.Select(vote => ProposalVote.Cast(cycle, vote.MemberId, vote.ProposalId)));
        await db.SaveChangesAsync();
    }

    private static async Task ThinOutAsync(IServiceProvider services, Guid proposalId)
    {
        await using var scope = services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var proposal = await db.Set<EventProposal>().SingleAsync(item => item.Id == proposalId);
        proposal.MarkLost();
        await db.SaveChangesAsync();
    }

    private static async Task<int> RunWorkerPassAsync(WebApplicationFactory<Program> factory)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<ICommunityEventsWorker>().ProcessDueAsync();
    }
}
