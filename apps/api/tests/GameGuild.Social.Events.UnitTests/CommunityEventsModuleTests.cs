using System.Reflection;
using FluentAssertions;
using FluentValidation;
using GameGuild.CQRS;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;
using GameGuild.Social.Events.Contracts;
using GameGuild.Social.Events.Controllers;
using GameGuild.Social.Events.Services;
using GameGuild.Social.Events.Validation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Routing;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Xunit;

namespace GameGuild.Social.Events.UnitTests;

internal sealed class StubSender : ISender
{
    private readonly Dictionary<Type, object?> _responses = [];

    public object? LastRequest { get; private set; }

    public List<object> Requests { get; } = [];

    public void SetResponse<TRequest>(object? response) => _responses[typeof(TRequest)] = response;

    public Task<TResponse> Send<TResponse>(IRequest<TResponse> request, CancellationToken cancellationToken = default)
    {
        LastRequest = request;
        Requests.Add(request);
        var response = _responses.TryGetValue(request.GetType(), out var configured) ? configured : default;
        return Task.FromResult(response is TResponse typed ? typed : default!);
    }

    public Task Send<TRequest>(TRequest request, CancellationToken cancellationToken = default)
        where TRequest : IRequest
    {
        LastRequest = request;
        Requests.Add(request);
        return Task.CompletedTask;
    }

    public Task<object?> Send(object request, CancellationToken cancellationToken = default)
    {
        LastRequest = request;
        Requests.Add(request);
        return Task.FromResult(_responses.TryGetValue(request.GetType(), out var configured) ? configured : null);
    }
}

internal sealed class StaticOptionsMonitor<T>(T value) : IOptionsMonitor<T>
{
    public T CurrentValue { get; } = value;

    public T Get(string? name) => CurrentValue;

    public IDisposable? OnChange(Action<T, string?> listener) => null;
}

public sealed class CommunityEventsControllerTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(14);

    private static ActorContext Actor(Guid userId, Guid? tenantId, params string[] roles) =>
        new()
        {
            ActorKind = ActorKind.User,
            SubjectId = userId.ToString(),
            TenantId = tenantId,
            Roles = roles.ToHashSet(StringComparer.OrdinalIgnoreCase),
            Permissions = new HashSet<string>(StringComparer.OrdinalIgnoreCase),
            TypedAttributes = ActorAttributes.Empty,
            IsAuthenticated = true
        };

    private static (TController Controller, StubSender Sender) CreateController<TController>(ActorContext actor)
        where TController : ControllerBase
    {
        var sender = new StubSender();
        var accessor = new ActorContextAccessor();
        accessor.SetActorContext(actor);
        var controller = (TController)Activator.CreateInstance(typeof(TController), sender, accessor)!;
        return (controller, sender);
    }

    private static CreateEventSeriesRequest Request(Guid? hostUserId = null) =>
        new("Weekly workshop", null, null, "UTC", Start, [Start.DayOfWeek], HostUserId: hostUserId);

    [Fact]
    public async Task Create_TakesTheTenantAndTheHostFromTheAuthenticatedActor()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var (controller, sender) = CreateController<CommunityEventsController>(Actor(userId, tenantId, "TenantAdmin"));
        var created = Series(tenantId, userId);
        sender.SetResponse<CreateEventSeriesCommand>(created);

        var result = await controller.Create(Request(), CancellationToken.None);

        result.Result.Should().BeOfType<CreatedAtActionResult>().Which.Value.Should().Be(created);
        sender.LastRequest.Should().BeOfType<CreateEventSeriesCommand>().Which.Should().BeEquivalentTo(
            new CreateEventSeriesCommand(
                tenantId, userId, "Weekly workshop", null, null, "UTC", Start, [Start.DayOfWeek], 1, TestSeries.DurationMinutes,
                EventSeries.DefaultHorizonWeeks, EventSeries.DefaultProposalWindowDays, EventSeries.DefaultVoteWindowDays,
                EventSeries.DefaultMinProposals, EventSeries.DefaultMaxProposalsPerMember, ActorIsTenantAdmin: true));
    }

    [Fact]
    public async Task Create_RefusesAMemberWhoIsNotATenantAdministrator()
    {
        var (controller, sender) = CreateController<CommunityEventsController>(Actor(Guid.NewGuid(), Guid.NewGuid(), "Member"));

        (await controller.Create(Request(), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        sender.LastRequest.Should().BeNull("nothing is sent for a member who tries to create a series");
    }

    [Fact]
    public async Task Create_LetsAnAdministratorNameAnotherMemberAsHost()
    {
        var hostId = Guid.NewGuid();
        var (controller, sender) = CreateController<CommunityEventsController>(Actor(Guid.NewGuid(), Guid.NewGuid(), "TenantAdmin"));
        sender.SetResponse<CreateEventSeriesCommand>(Series(Guid.NewGuid(), hostId));

        await controller.Create(Request(hostUserId: hostId), CancellationToken.None);

        sender.LastRequest.Should().BeOfType<CreateEventSeriesCommand>().Which.HostUserId.Should().Be(hostId);
    }

    [Fact]
    public async Task Actions_WithoutATenantContextAreForbiddenBeforeAnyCommandIsSent()
    {
        var (controller, sender) = CreateController<CommunityEventsController>(Actor(Guid.NewGuid(), null, "SystemAdmin"));
        var (cycles, cycleSender) = CreateController<ChoiceCyclesController>(Actor(Guid.NewGuid(), null, "SystemAdmin"));

        (await controller.Create(Request(), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await controller.Get(Guid.NewGuid(), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await controller.List(includeDrafts: true, CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await controller.Occurrences(Guid.NewGuid(), null, null, CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await controller.CurrentCycle(Guid.NewGuid(), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await controller.SetStatus(Guid.NewGuid(), new SetEventSeriesStatusRequest(EventSeriesStatus.Published), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await controller.CancelOccurrence(Guid.NewGuid(), new CancelEventOccurrenceRequest("Host is away."), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();

        (await cycles.Get(Guid.NewGuid(), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await cycles.SubmitProposal(Guid.NewGuid(), new SubmitEventProposalRequest("Intro", null, null, null), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await cycles.CastVote(Guid.NewGuid(), new CastProposalVoteRequest(Guid.NewGuid()), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await cycles.Resolve(Guid.NewGuid(), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();
        (await cycles.Void(Guid.NewGuid(), new VoidChoiceCycleRequest("Reason"), CancellationToken.None)).Result.Should().BeOfType<ForbidResult>();

        sender.Requests.Should().BeEmpty();
        cycleSender.Requests.Should().BeEmpty();
    }

    [Fact]
    public async Task Reads_PassTheTenantsIdentifiersToTheQueries()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var (controller, sender) = CreateController<CommunityEventsController>(Actor(userId, tenantId));
        var seriesId = Guid.NewGuid();
        sender.SetResponse<GetEventSeriesQuery>(Series(tenantId, Guid.NewGuid()));
        sender.SetResponse<GetEventOccurrencesQuery>(Array.Empty<EventOccurrenceDto>());
        sender.SetResponse<GetCurrentChoiceCycleQuery>(null);

        (await controller.Get(seriesId, CancellationToken.None)).Result.Should().BeOfType<OkObjectResult>();
        sender.LastRequest.Should().BeOfType<GetEventSeriesQuery>().Which.Should().Be(new GetEventSeriesQuery(tenantId, seriesId));

        (await controller.Occurrences(seriesId, Start, Start.AddDays(7), CancellationToken.None)).Result.Should().BeOfType<OkObjectResult>();
        sender.LastRequest.Should().BeOfType<GetEventOccurrencesQuery>().Which.Should().Be(new GetEventOccurrencesQuery(tenantId, seriesId, Start, Start.AddDays(7)));

        (await controller.CurrentCycle(seriesId, CancellationToken.None)).Result.Should().BeOfType<NotFoundResult>();
        sender.LastRequest.Should().BeOfType<GetCurrentChoiceCycleQuery>().Which.Should().Be(new GetCurrentChoiceCycleQuery(tenantId, seriesId, userId));
    }

    [Fact]
    public async Task List_HidesDraftsFromMembers()
    {
        var (member, memberSender) = CreateController<CommunityEventsController>(Actor(Guid.NewGuid(), Guid.NewGuid()));
        memberSender.SetResponse<ListEventSeriesQuery>(Array.Empty<EventSeriesDto>());

        await member.List(includeDrafts: true, CancellationToken.None);

        memberSender.LastRequest.Should().BeOfType<ListEventSeriesQuery>().Which.IncludeDrafts.Should().BeFalse();
    }

    [Fact]
    public async Task List_ShowsDraftsToAdministrators()
    {
        var (admin, adminSender) = CreateController<CommunityEventsController>(Actor(Guid.NewGuid(), Guid.NewGuid(), "TenantAdmin"));
        adminSender.SetResponse<ListEventSeriesQuery>(Array.Empty<EventSeriesDto>());

        await admin.List(includeDrafts: true, CancellationToken.None);

        adminSender.LastRequest.Should().BeOfType<ListEventSeriesQuery>().Which.IncludeDrafts.Should().BeTrue();
    }

    [Fact]
    public async Task MemberActions_TakeTheMemberFromTheAuthenticatedActor()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var (controller, sender) = CreateController<ChoiceCyclesController>(Actor(userId, tenantId));
        var cycleId = Guid.NewGuid();
        var proposalId = Guid.NewGuid();
        sender.SetResponse<SubmitEventProposalCommand>(new EventProposalDto(proposalId, cycleId, userId, "Intro", null, null, null, EventProposalStatus.Active, 0, true));
        sender.SetResponse<CastProposalVoteCommand>(new ProposalVoteDto(Guid.NewGuid(), cycleId, proposalId));

        var submitted = await controller.SubmitProposal(cycleId, new SubmitEventProposalRequest("Intro", "Basics", "talk", 45), CancellationToken.None);

        submitted.Result.Should().BeOfType<CreatedAtActionResult>();
        sender.LastRequest.Should().BeOfType<SubmitEventProposalCommand>().Which.Should().Be(
            new SubmitEventProposalCommand(tenantId, cycleId, userId, "Intro", "Basics", "talk", 45));

        (await controller.CastVote(cycleId, new CastProposalVoteRequest(proposalId), CancellationToken.None)).Result.Should().BeOfType<OkObjectResult>();
        sender.LastRequest.Should().BeOfType<CastProposalVoteCommand>().Which.Should().Be(new CastProposalVoteCommand(tenantId, cycleId, userId, proposalId));

        (await controller.Get(cycleId, CancellationToken.None)).Result.Should().BeOfType<NotFoundResult>();
        sender.LastRequest.Should().BeOfType<GetChoiceCycleQuery>().Which.Should().Be(new GetChoiceCycleQuery(tenantId, cycleId, userId));
    }

    [Fact]
    public async Task ManagementActions_PassTheActingMemberAndTheAdministratorFlag()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var actor = Actor(userId, tenantId, "TenantAdmin");
        actor.IsTenantAdmin.Should().BeTrue("a member holding the tenant administrator role is an administrator");
        var seriesId = Guid.NewGuid();
        var occurrenceId = Guid.NewGuid();
        var (controller, sender) = CreateController<CommunityEventsController>(actor);
        sender.SetResponse<SetEventSeriesStatusCommand>(Series(tenantId, userId));

        (await controller.SetStatus(seriesId, new SetEventSeriesStatusRequest(EventSeriesStatus.Paused), CancellationToken.None)).Result.Should().BeOfType<OkObjectResult>();
        sender.LastRequest.Should().BeOfType<SetEventSeriesStatusCommand>().Which.Should().Be(
            new SetEventSeriesStatusCommand(tenantId, seriesId, userId, true, EventSeriesStatus.Paused));

        (await controller.CancelOccurrence(occurrenceId, new CancelEventOccurrenceRequest("Host is away."), CancellationToken.None)).Result.Should().BeOfType<OkObjectResult>().Which.Value.Should().BeNull();
        sender.LastRequest.Should().BeOfType<CancelEventOccurrenceCommand>().Which.Should().Be(
            new CancelEventOccurrenceCommand(tenantId, occurrenceId, userId, true, "Host is away."));

        var (cycles, cycleSender) = CreateController<ChoiceCyclesController>(actor);
        var cycleId = Guid.NewGuid();

        (await cycles.Resolve(cycleId, CancellationToken.None)).Result.Should().BeOfType<OkObjectResult>().Which.Value.Should().BeNull();
        cycleSender.LastRequest.Should().BeOfType<ResolveChoiceCycleCommand>().Which.Should().Be(new ResolveChoiceCycleCommand(tenantId, cycleId, userId, true));

        (await cycles.Void(cycleId, new VoidChoiceCycleRequest("Reason"), CancellationToken.None)).Result.Should().BeOfType<OkObjectResult>().Which.Value.Should().BeNull();
        cycleSender.LastRequest.Should().BeOfType<VoidChoiceCycleCommand>().Which.Should().Be(new VoidChoiceCycleCommand(tenantId, cycleId, userId, true, "Reason"));
    }

    [Fact]
    public async Task MissingAnswers_BecomeNotFound()
    {
        var tenantId = Guid.NewGuid();
        var (controller, sender) = CreateController<CommunityEventsController>(Actor(Guid.NewGuid(), tenantId));
        sender.SetResponse<GetEventSeriesQuery>(null);
        sender.SetResponse<GetCurrentChoiceCycleQuery>(null);

        (await controller.Get(Guid.NewGuid(), CancellationToken.None)).Result.Should().BeOfType<NotFoundResult>();
        (await controller.CurrentCycle(Guid.NewGuid(), CancellationToken.None)).Result.Should().BeOfType<NotFoundResult>();
    }

    [Fact]
    public void EveryEndpoint_RequiresAuthentication()
    {
        var controllers = new[] { typeof(CommunityEventsController), typeof(ChoiceCyclesController) };

        foreach (var controller in controllers)
        {
            controller.Should().BeDecoratedWith<AuthorizeAttribute>();

            // The gate of the request pipeline hides one prefix: every controller has to live under it.
            ('/' + controller.GetCustomAttribute<RouteAttribute>()!.Template)
                .Should().StartWith(CommunityEventsFeatureGateMiddleware.PathPrefix);

            var actions = controller.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
                .Where(method => method.GetCustomAttributes(typeof(HttpMethodAttribute), true).Any())
                .ToArray();

            actions.Should().HaveCountGreaterThan(0);
            foreach (var action in actions)
            {
                action.GetCustomAttributes(typeof(AllowAnonymousAttribute), true).Should().BeEmpty(
                    $"no endpoint of {controller.Name} may opt out of the authentication the controller requires");
            }
        }
    }

    private static EventSeriesDto Series(Guid tenantId, Guid hostId) =>
        new(
            Guid.NewGuid(),
            tenantId,
            "weekly-workshop",
            "Weekly workshop",
            null,
            hostId,
            "UTC",
            1,
            [Start.DayOfWeek.ToString()],
            TestSeries.DurationMinutes,
            Start,
            EventSeries.DefaultHorizonWeeks,
            EventSeries.DefaultProposalWindowDays,
            EventSeries.DefaultVoteWindowDays,
            EventSeries.DefaultMinProposals,
            EventSeries.DefaultMaxProposalsPerMember,
            EventSeriesStatus.Draft,
            TestSeries.Now,
            TestSeries.Now);
}

public sealed class CommunityEventsFeatureGateTests
{
    [Theory]
    [InlineData("/api/social/events", 404)]
    [InlineData("/api/social/events/series", 404)]
    [InlineData("/api/social/events/series/{seriesId}/cycle/current", 404)]
    [InlineData("/API/SOCIAL/EVENTS/cycles", 404)]
    [InlineData("/api/social/events-other/series", 200)]
    [InlineData("/api/social/groups", 200)]
    [InlineData("/health", 200)]
    public async Task WhileTheFeatureIsSwitchedOff_OnlyItsOwnPrefixAnswers404(string path, int expected)
    {
        var context = new DefaultHttpContext();
        context.Request.Path = path;
        var called = false;
        var middleware = new CommunityEventsFeatureGateMiddleware(_ => { called = true; return Task.CompletedTask; });

        await middleware.InvokeAsync(context, new StaticOptionsMonitor<CommunityEventsOptions>(new CommunityEventsOptions { Enabled = false }));

        context.Response.StatusCode.Should().Be(expected);
        called.Should().Be(expected == 200, "the rest of the pipeline runs for every other route");
    }

    [Theory]
    [InlineData("/api/social/events/series")]
    [InlineData("/API/SOCIAL/EVENTS/cycles/{cycleId}/votes")]
    public async Task OnceTheFeatureIsSwitchedOn_EveryRequestPasses(string path)
    {
        var context = new DefaultHttpContext();
        context.Request.Path = path;
        var called = false;
        var middleware = new CommunityEventsFeatureGateMiddleware(_ => { called = true; return Task.CompletedTask; });

        await middleware.InvokeAsync(context, new StaticOptionsMonitor<CommunityEventsOptions>(new CommunityEventsOptions { Enabled = true }));

        called.Should().BeTrue();
        context.Response.StatusCode.Should().Be(200);
    }

    [Fact]
    public void TheFeatureShipsSwitchedOff()
    {
        new CommunityEventsOptions().Enabled.Should().BeFalse();
        CommunityEventsOptions.SectionName.Should().Be("CommunityEvents");
    }
}

public sealed class CommunityEventsValidatorsTests
{
    private static readonly DateTime Start = TestSeries.Now.AddDays(14);

    [Fact]
    public void AWellFormedSeriesPasses()
    {
        using var clock = FrozenClock.At(TestSeries.Now);

        new CreateEventSeriesCommandValidator().Validate(SeriesCommand()).IsValid.Should().BeTrue();
    }

    [Fact]
    public void ASeriesThatTheDomainWouldRejectAnswersThePropertyAndTheReason()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var rejections = new (string Property, Action<SeriesInput> Change, string Message)[]
        {
            ("Title", series => series.Title = "   ", "Title is required."),
            ("Title", series => series.Title = new string('a', 161), $"Title cannot exceed {EventSeries.MaxTitleLength} characters."),
            ("Slug", series => series.Slug = "weekly_workshop", "A slug may only contain letters, digits and hyphens."),
            ("Slug", series => series.Slug = "has spaces", "A slug may only contain letters, digits and hyphens."),
            ("Description", series => series.Description = new string('a', 2001), $"Description cannot exceed {EventSeries.MaxDescriptionLength} characters."),
            ("TimeZoneId", series => series.TimeZoneId = " ", "Time zone is required."),
            ("TimeZoneId", series => series.TimeZoneId = "Mars/Olympus_Mons", "Unknown time zone identifier; use an IANA id such as America/Sao_Paulo."),
            ("FirstStartsAtUtc", series => series.FirstStartsAtUtc = TestSeries.Now, "The first occurrence must start in the future."),
            ("FirstStartsAtUtc", series => series.FirstStartsAtUtc = Start.AddDays(1), "The first occurrence must fall on one of the series weekdays in its time zone."),
            ("DaysOfWeek", series => series.DaysOfWeek = [], "At least one weekday is required."),
            ("DaysOfWeek", series => series.DaysOfWeek = [(DayOfWeek)12], "Every weekday must be a valid day of the week."),
            ("IntervalWeeks", series => series.IntervalWeeks = 0, "The interval must be between 1 and 52 weeks."),
            ("IntervalWeeks", series => series.IntervalWeeks = 53, "The interval must be between 1 and 52 weeks."),
            ("DurationMinutes", series => series.DurationMinutes = 0, "The duration must be between 1 and 1440 minutes."),
            ("DurationMinutes", series => series.DurationMinutes = 1441, "The duration must be between 1 and 1440 minutes."),
            ("ProposalWindowDays", series => series.ProposalWindowDays = 0, "The proposal window must be between 1 and 28 days."),
            ("ProposalWindowDays", series => series.ProposalWindowDays = 29, "The proposal window must be between 1 and 28 days."),
            ("VoteWindowDays", series => series.VoteWindowDays = 3, "The vote window must be at least 4 days."),
            ("VoteWindowDays", series => series.VoteWindowDays = 10, "The vote window must be shorter than the proposal window."),
            ("VoteWindowDays", series => { series.ProposalWindowDays = 5; series.VoteWindowDays = 5; }, "The vote window must be shorter than the proposal window."),
            ("HorizonWeeks", series => series.HorizonWeeks = 2, "The horizon must leave a week beyond the proposal window."),
            ("HorizonWeeks", series => series.HorizonWeeks = 27, "The horizon must be between 1 and 26 weeks."),
            ("MinProposals", series => series.MinProposals = 0, $"The minimum number of proposals must be between 1 and {CreateEventSeriesCommandValidator.MaxMinProposals}."),
            ("MaxProposalsPerMember", series => series.MaxProposalsPerMember = 11, $"The proposal limit per member must be between 1 and {CreateEventSeriesCommandValidator.MaxMaxProposalsPerMember}.")
        };

        foreach (var (property, change, message) in rejections)
        {
            var result = new CreateEventSeriesCommandValidator().Validate(SeriesCommand(change));

            result.IsValid.Should().BeFalse($"{property}: {message}");
            result.Errors.Should().Contain(error => error.PropertyName == property && error.ErrorMessage == message);
        }
    }

    [Fact]
    public void TheShortestHorizonHoldsTheLongestProposalWindow()
    {
        using var clock = FrozenClock.At(TestSeries.Now);

        new CreateEventSeriesCommandValidator().Validate(SeriesCommand(series => series.HorizonWeeks = 5)).IsValid.Should().BeTrue();
    }

    [Fact]
    public void AnIanaZonePassesAndIsCheckedOnItsLocalWeekday()
    {
        using var clock = FrozenClock.At(TestSeries.Now);

        // 02:00 UTC on a Thursday is 23:00 on Wednesday in Sao Paulo: the series day is the local one.
        var valid = SeriesCommand(series =>
        {
            series.TimeZoneId = "America/Sao_Paulo";
            series.FirstStartsAtUtc = new DateTime(2026, 1, 8, 2, 0, 0, DateTimeKind.Utc);
            series.DaysOfWeek = [DayOfWeek.Wednesday];
        });
        new CreateEventSeriesCommandValidator().Validate(valid).IsValid.Should().BeTrue();

        var utcWeekday = SeriesCommand(series =>
        {
            series.TimeZoneId = "America/Sao_Paulo";
            series.FirstStartsAtUtc = new DateTime(2026, 1, 8, 2, 0, 0, DateTimeKind.Utc);
            series.DaysOfWeek = [DayOfWeek.Thursday];
        });
        new CreateEventSeriesCommandValidator().Validate(utcWeekday).Errors.Should().Contain(error => error.PropertyName == "FirstStartsAtUtc");
    }

    [Fact]
    public void TheSeriesValidatorEvaluatesTheClockAtValidationTime()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var validator = new CreateEventSeriesCommandValidator();
        var command = SeriesCommand();

        validator.Validate(command).IsValid.Should().BeTrue();

        clock.Advance(TimeSpan.FromDays(30));

        validator.Validate(command).Errors.Should().Contain(error => error.PropertyName == "FirstStartsAtUtc");
    }

    [Fact]
    public void ConflictClassifierRecognizesConcurrencyAndUniqueViolationsOnly()
    {
        CommunityEventsAccess.IsConcurrencyOrUniqueConflict(new DbUpdateConcurrencyException("stale")).Should().BeTrue();
        CommunityEventsAccess.IsUniqueViolation(new DbUpdateException("unique", new FakeDbException("23505"))).Should().BeTrue();
        CommunityEventsAccess.IsConcurrencyOrUniqueConflict(new DbUpdateException("timeout", new FakeDbException("57014"))).Should().BeFalse();
        CommunityEventsAccess.IsConcurrencyOrUniqueConflict(new DbUpdateException("generic", new InvalidOperationException())).Should().BeFalse();
    }

    private sealed class FakeDbException(string sqlState) : System.Data.Common.DbException
    {
        public override string? SqlState => sqlState;
    }

    [Fact]
    public void AProposalWithAnEstimateOutOfRangeIsRejected()
    {
        var command = new SubmitEventProposalCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), "Intro", null, null, 4);

        new SubmitEventProposalCommandValidator().Validate(command).Errors.Should().ContainSingle().Which.ErrorMessage.Should().Be("The estimate must be between 5 and 1440 minutes.");
    }

    [Fact]
    public void AProposalWithoutAnEstimatePasses()
    {
        var command = new SubmitEventProposalCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), "Intro", null, null, null);

        new SubmitEventProposalCommandValidator().Validate(command).IsValid.Should().BeTrue();
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void ABlankReasonIsRejected(string reason)
    {
        new CancelEventOccurrenceCommandValidator().Validate(new CancelEventOccurrenceCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), false, reason))
            .Errors.Should().ContainSingle().Which.ErrorMessage.Should().Be("Cancellation reason is required.");
        new VoidChoiceCycleCommandValidator().Validate(new VoidChoiceCycleCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), false, reason))
            .Errors.Should().ContainSingle().Which.ErrorMessage.Should().Be("A reason is required.");
    }

    [Fact]
    public void ReasonsUpToTheLimitPass()
    {
        var reason = new string('a', 500);

        new CancelEventOccurrenceCommandValidator().Validate(new CancelEventOccurrenceCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), false, reason)).IsValid.Should().BeTrue();
        new VoidChoiceCycleCommandValidator().Validate(new VoidChoiceCycleCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), false, reason)).IsValid.Should().BeTrue();
        new CancelEventOccurrenceCommandValidator().Validate(new CancelEventOccurrenceCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), false, reason + "a")).IsValid.Should().BeFalse();
        new VoidChoiceCycleCommandValidator().Validate(new VoidChoiceCycleCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), false, reason + "a")).IsValid.Should().BeFalse();
    }

    [Fact]
    public void AnEmptyIdentifierIsRejectedOnEveryRequest()
    {
        new CastProposalVoteCommandValidator().Validate(new CastProposalVoteCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.Empty)).IsValid.Should().BeFalse();
        new ResolveChoiceCycleCommandValidator().Validate(new ResolveChoiceCycleCommand(Guid.NewGuid(), Guid.Empty, Guid.NewGuid(), false)).IsValid.Should().BeFalse();
        new SubmitEventProposalCommandValidator().Validate(new SubmitEventProposalCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.Empty, "Intro", null, null, null)).IsValid.Should().BeFalse();
        new CancelEventOccurrenceCommandValidator().Validate(new CancelEventOccurrenceCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), false, "Host is away.")).IsValid.Should().BeTrue();
        new GetEventSeriesQueryValidator().Validate(new GetEventSeriesQuery(Guid.NewGuid(), Guid.Empty)).IsValid.Should().BeFalse();
        new ListEventSeriesQueryValidator().Validate(new ListEventSeriesQuery(Guid.Empty, false)).IsValid.Should().BeFalse();
        new GetEventOccurrencesQueryValidator().Validate(new GetEventOccurrencesQuery(Guid.NewGuid(), Guid.NewGuid(), null, null)).IsValid.Should().BeTrue();
        new GetCurrentChoiceCycleQueryValidator().Validate(new GetCurrentChoiceCycleQuery(Guid.NewGuid(), Guid.NewGuid(), null)).IsValid.Should().BeTrue();
        new GetChoiceCycleQueryValidator().Validate(new GetChoiceCycleQuery(Guid.NewGuid(), Guid.NewGuid(), null)).IsValid.Should().BeTrue();
        new SetEventSeriesStatusCommandValidator().Validate(new SetEventSeriesStatusCommand(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), false, (EventSeriesStatus)42)).IsValid.Should().BeFalse();
    }

    private static CreateEventSeriesCommand SeriesCommand(Action<SeriesInput>? change = null)
    {
        var input = new SeriesInput();
        change?.Invoke(input);
        return new CreateEventSeriesCommand(
            Guid.NewGuid(),
            Guid.NewGuid(),
            input.Title,
            input.Slug,
            input.Description,
            input.TimeZoneId,
            input.FirstStartsAtUtc,
            input.DaysOfWeek,
            input.IntervalWeeks,
            input.DurationMinutes,
            input.HorizonWeeks,
            input.ProposalWindowDays,
            input.VoteWindowDays,
            input.MinProposals,
            input.MaxProposalsPerMember,
            ActorIsTenantAdmin: true);
    }

    private sealed class SeriesInput
    {
        public string Title { get; set; } = "Weekly workshop";

        public string? Slug { get; set; }

        public string? Description { get; set; }

        public string TimeZoneId { get; set; } = "UTC";

        public DateTime FirstStartsAtUtc { get; set; } = Start;

        public IReadOnlyList<DayOfWeek> DaysOfWeek { get; set; } = [Start.DayOfWeek];

        public int IntervalWeeks { get; set; } = 1;

        public int DurationMinutes { get; set; } = TestSeries.DurationMinutes;

        public int HorizonWeeks { get; set; } = EventSeries.DefaultHorizonWeeks;

        public int ProposalWindowDays { get; set; } = EventSeries.DefaultProposalWindowDays;

        public int VoteWindowDays { get; set; } = EventSeries.DefaultVoteWindowDays;

        public int MinProposals { get; set; } = EventSeries.DefaultMinProposals;

        public int MaxProposalsPerMember { get; set; } = EventSeries.DefaultMaxProposalsPerMember;
    }
}

public sealed class CommunityEventsModuleTests
{
    private static Type[] Requests =>
        typeof(EventSeries).Assembly.GetTypes()
            .Where(type => type is { IsClass: true, IsAbstract: false })
            .SelectMany(type => type.GetInterfaces())
            .Where(@interface => @interface.IsGenericType && @interface.GetGenericTypeDefinition() == typeof(IRequestHandler<,>))
            .Select(@interface => @interface.GetGenericArguments()[0])
            .Distinct()
            .ToArray();

    [Fact]
    public void EveryCommand_HasExactlyOneContractWithAStableCode()
    {
        var assembly = typeof(EventSeries).Assembly;
        var commands = assembly.GetTypes()
            .Where(type => type is { IsClass: true, IsAbstract: false })
            .Where(type => type.GetInterfaces().Any(@interface =>
                @interface == typeof(ICommand)
                || (@interface.IsGenericType && @interface.GetGenericTypeDefinition() == typeof(ICommand<>))))
            .ToArray();
        var contracts = assembly.GetCustomAttributes<UseCaseEventContractAttribute>();

        commands.Should().HaveCount(7);
        contracts.Should().HaveCount(commands.Length);
        contracts.Select(contract => contract.CommandType).Should().BeEquivalentTo(commands);
        contracts.Select(contract => contract.OperationCode).Should().BeEquivalentTo(
            "social.events.cancel-event-occurrence",
            "social.events.cast-proposal-vote",
            "social.events.create-event-series",
            "social.events.resolve-choice-cycle",
            "social.events.set-event-series-status",
            "social.events.submit-event-proposal",
            "social.events.void-choice-cycle");
        contracts.Should().OnlyContain(contract => !string.IsNullOrWhiteSpace(contract.NoDomainEventReason));
    }

    [Fact]
    public void EveryRequest_HasExactlyOneHandlerAndOneValidator()
    {
        var assembly = typeof(EventSeries).Assembly;
        var handled = Requests
            .GroupBy(request => request)
            .ToDictionary(group => group.Key, group => group.Count());
        var validated = assembly.GetTypes()
            .Where(type => type is { IsClass: true, IsAbstract: false })
            .SelectMany(type => type.GetInterfaces())
            .Where(@interface => @interface.IsGenericType && @interface.GetGenericTypeDefinition() == typeof(IValidator<>))
            .Select(@interface => @interface.GetGenericArguments()[0])
            .GroupBy(request => request)
            .ToDictionary(group => group.Key, group => group.Count());

        handled.Keys.Should().HaveCount(12);
        handled.Values.Should().OnlyContain(count => count == 1);
        validated.Keys.Should().BeEquivalentTo(handled.Keys);
        validated.Values.Should().OnlyContain(count => count == 1);
    }

    [Fact]
    public void TheModule_RegistersItsServicesAndTheWorker()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["CommunityEvents:Enabled"] = "true",
                ["CommunityEvents:WorkerIntervalSeconds"] = "60"
            })
            .Build();
        var services = new SocialEventsModule().ConfigureServices(new ServiceCollection(), configuration);
        services.AddLogging();
        services.AddScoped<IApplicationDbContext>(_ => TestSocialEventsDbContext.Create());
        using var provider = services.BuildServiceProvider();

        provider.GetRequiredService<IEventSeriesService>().Should().BeOfType<EventSeriesService>();
        provider.GetRequiredService<IChoiceCastService>().Should().BeOfType<ChoiceCastService>();
        provider.GetRequiredService<IEventSeriesHydrationService>().Should().BeOfType<EventSeriesHydrationService>();
        provider.GetRequiredService<ICommunityEventsWorker>().Should().BeOfType<CommunityEventsWorker>();
        provider.GetServices<IHostedService>().Should().ContainSingle(service => service is CommunityEventsBackgroundService);

        var options = provider.GetRequiredService<IOptionsMonitor<CommunityEventsOptions>>();
        options.CurrentValue.Enabled.Should().BeTrue();
        options.CurrentValue.WorkerIntervalSeconds.Should().Be(60);
    }

    [Fact]
    public void TheModule_BindsTheOptionsFromItsOwnSection()
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection().Build();
        var services = new ServiceCollection().AddSocialEventsModule(configuration);
        using var provider = services.BuildServiceProvider();

        provider.GetRequiredService<IOptionsMonitor<CommunityEventsOptions>>().CurrentValue.Should().BeEquivalentTo(new CommunityEventsOptions());
    }

    [Fact]
    public async Task TheWorker_GeneratesTheWeeksOfASeriesThatIsDue()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var dbContext = TestSocialEventsDbContext.Create();
        var series = TestSeries.Published(TestSeries.Now.AddDays(7), TestSeries.Now);
        dbContext.Set<EventSeries>().Add(series);
        await dbContext.SaveChangesAsync();
        var worker = CreateWorker(dbContext);

        var processed = await worker.ProcessDueAsync();

        processed.Should().Be(9, "eight weeks are generated and the first cast, whose voting window opens now, is moved forward");
        (await dbContext.Set<ChoiceCycle>().CountAsync()).Should().Be(8);
        (await dbContext.Set<ChoiceCycle>().CountAsync(cycle => cycle.Status == ChoiceCycleStatus.Voting)).Should().Be(1);
        series.GeneratedUntilUtc.Should().NotBeNull();
    }

    [Fact]
    public async Task TheWorker_LeavesAnUnpublishedSeriesAlone()
    {
        using var clock = FrozenClock.At(TestSeries.Now);
        var dbContext = TestSocialEventsDbContext.Create();
        dbContext.Set<EventSeries>().Add(TestSeries.CreateSeries(TestSeries.Now.AddDays(7)));
        await dbContext.SaveChangesAsync();

        var processed = await CreateWorker(dbContext).ProcessDueAsync();

        processed.Should().Be(0);
        (await dbContext.Set<EventOccurrence>().CountAsync()).Should().Be(0);
    }

    [Fact]
    public void TheModel_UsesTheTableNamesOfTheDesign()
    {
        using var dbContext = TestSocialEventsDbContext.Create();

        var tables = dbContext.Model.GetEntityTypes()
            .Where(entity => !entity.IsOwned())
            .Select(entity => entity.GetTableName())
            .Order(StringComparer.Ordinal)
            .ToArray();

        tables.Should().BeEquivalentTo(
            "social_event_choice_cycles",
            "social_event_occurrences",
            "social_event_proposal_votes",
            "social_event_proposals",
            "social_event_series");
    }

    private static CommunityEventsWorker CreateWorker(TestSocialEventsDbContext dbContext)
    {
        var hydration = new EventSeriesHydrationService(dbContext, NullLogger<EventSeriesHydrationService>.Instance);
        return new CommunityEventsWorker(hydration, new ChoiceCastService(dbContext, hydration, NullLogger<ChoiceCastService>.Instance));
    }
}
