using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using FluentAssertions;
using GameGuild.Learning.Assessments.CodeAdapter;
using GameGuild.Learning.Assessments.Grading.Abstractions;
using GameGuild.Learning.Assessments.Grading.Authoring;
using GameGuild.Learning.Assessments.Grading.Capabilities;
using GameGuild.Learning.Assessments.Grading.Contracts;
using GameGuild.Learning.Assessments.Grading.Persistence;
using GameGuild.Learning.Assessments.Grading.Runtime;
using GameGuild.Learning.Courses;
using GameGuild.Learning.Grading.Contracts;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace GameGuild.Learning.Assessments.CodeAdapter.Tests;

public sealed class CodeOfficialIdentityBoundaryTests
{
    public static TheoryData<string, string> RejectedIdentities
    {
        get
        {
            var rows = new TheoryData<string, string>();
            foreach (var family in new[] { "function", "standard-io" })
            foreach (var axis in new[]
            {
                "snapshot-schema", "content-type", "adapter-key", "adapter-version", "handler-key", "handler-version",
                "definition-type", "definition-version", "definition-family", "response-schema", "response-content-type",
                "payload-schema", "toolchain-version", "toolchain-abi", "toolchain-digest", "runtime",
            })
            {
                rows.Add(family, axis);
            }
            return rows;
        }
    }

    [Theory]
    [InlineData("function")]
    [InlineData("standard-io")]
    public async Task OfficialSubmit_CanonicalIdentityFinalizesExactlyOneResult(string family)
    {
        await using var fixture = await Fixture.CreateAsync(family, null);
        var result = await fixture.Orchestrator.SubmitAsync(fixture.Execution.Id, fixture.Response);

        result.ExecutionStatus.Should().Be(PersistedGradingExecutionStatus.Completed);
        result.RoundStatus.Should().Be(PersistedGradeRoundStatus.Finalized);
        result.Result.Should().NotBeNull();
        result.Result!.Score.Should().Be(ScoreValue.FromUnits(10000));
        result.Result.MaxScore.Should().Be(ScoreValue.FromUnits(10000));
        result.Result.Items.Should().ContainSingle().Which.HandlerKey.Should().Be("code-wasm-review");
        fixture.Executor.Calls.Should().Be(1);
        fixture.Executor.Toolchain.Should().Be(CodeToolchainIdentity.Current);
        fixture.Sink.Calls.Should().Be(1);
        fixture.Context.ChangeTracker.Clear();
        var execution = await fixture.Context.Set<GradingExecution>().SingleAsync();
        execution.ExecutionContext.Should().Be(ReviewExecutionContext.OfficialSubmission);
        execution.Status.Should().Be(PersistedGradingExecutionStatus.Completed);
        var round = await fixture.Context.Set<GradeRound>().SingleAsync();
        round.Status.Should().Be(PersistedGradeRoundStatus.Finalized);
        round.Score.Should().Be(ScoreValue.FromUnits(10000));
        (await fixture.Context.Set<GradeItemResult>().SingleAsync()).Score.Should().Be(ScoreValue.FromUnits(10000));
        (await fixture.Context.Set<ReviewEvidence>().CountAsync()).Should().Be(1);
    }

    [Theory]
    [MemberData(nameof(RejectedIdentities))]
    public async Task OfficialSubmit_RejectsUnknownIdentityWithoutProducingGrade(string family, string field)
    {
        await using var fixture = await Fixture.CreateAsync(family, field);
        Func<Task> submit = () => fixture.Orchestrator.SubmitAsync(fixture.Execution.Id, fixture.Response);

        switch (field)
        {
            case "snapshot-schema":
                await submit.Should().ThrowAsync<JsonException>().WithMessage("*Execution snapshot schemaVersion*");
                break;
            case "response-schema":
                await submit.Should().ThrowAsync<JsonException>().WithMessage("*Response envelope schemaVersion*");
                break;
            case "response-content-type":
                await submit.Should().ThrowAsync<JsonException>().WithMessage("*Response contentType must match*");
                break;
            case "payload-schema":
                await submit.Should().ThrowAsync<JsonException>().WithMessage("*response contract does not match*");
                break;
            case "definition-type":
                await submit.Should().ThrowAsync<JsonException>().WithMessage("*coding-assignment*");
                break;
            case "definition-version":
                await submit.Should().ThrowAsync<JsonException>().WithMessage("*Version*");
                break;
            case "definition-family":
                await submit.Should().ThrowAsync<JsonException>().WithMessage("*ExerciseType*");
                break;
            case "runtime":
                await submit.Should().ThrowAsync<JsonException>().WithMessage("*Coding execution configuration*");
                break;
            case "toolchain-version":
            case "toolchain-abi":
            case "toolchain-digest":
                await submit.Should().ThrowAsync<InvalidOperationException>().WithMessage("*frozen version*");
                break;
            default:
                await submit.Should().ThrowAsync<InvalidOperationException>().WithMessage("*manifest references*");
                break;
        }

        fixture.Executor.Calls.Should().Be(0);
        fixture.Sink.Calls.Should().Be(0);
        fixture.Execution.Status.Should().NotBe(PersistedGradingExecutionStatus.Completed);
        fixture.Execution.FinalizedAt.Should().BeNull();
        fixture.Context.ChangeTracker.Entries<GradeItemResult>().Should().BeEmpty();
        fixture.Context.ChangeTracker.Entries<ReviewEvidence>().Should().BeEmpty();
        fixture.Context.ChangeTracker.Entries<GradeRound>().Where(entry => entry.Entity.Score != null
            || entry.Entity.ResultState == "final" || entry.Entity.Status == PersistedGradeRoundStatus.Finalized
            || entry.Entity.FinalizedAt != null).Should().BeEmpty();
        fixture.Context.ChangeTracker.Clear();
        var retained = await fixture.Context.Set<GradingExecution>().SingleAsync();
        retained.ExecutionContext.Should().Be(ReviewExecutionContext.OfficialSubmission);
        retained.Status.Should().NotBe(PersistedGradingExecutionStatus.Completed);
        retained.FinalizedAt.Should().BeNull();
        var rounds = await fixture.Context.Set<GradeRound>().ToArrayAsync();
        rounds.Should().HaveCount(field is "handler-key" or "handler-version" or "toolchain-version"
            or "toolchain-abi" or "toolchain-digest" ? 1 : 0);
        foreach (var round in rounds)
        {
            round.Score.Should().BeNull();
            round.ResultState.Should().NotBe("final");
            round.Status.Should().NotBe(PersistedGradeRoundStatus.Finalized);
            round.FinalizedAt.Should().BeNull();
        }
        (await fixture.Context.Set<GradeItemResult>().CountAsync()).Should().Be(0);
        (await fixture.Context.Set<ReviewEvidence>().CountAsync()).Should().Be(0);
    }

    private sealed class Fixture : IAsyncDisposable
    {
        private Fixture(IdentityContext context, ServiceProvider provider, GradingExecution execution,
            AssessmentResponseEnvelopeV1 response, RecordingExecutor executor, RecordingSink sink)
        {
            Context = context;
            Provider = provider;
            Execution = execution;
            Response = response;
            Executor = executor;
            Sink = sink;
            Orchestrator = new GradingExecutionOrchestrator(context,
                provider.GetRequiredService<IAssessmentTypeAdapterResolver>(),
                provider.GetRequiredService<IReviewStageHandlerResolver>(), sink);
        }

        private ServiceProvider Provider { get; }
        public IdentityContext Context { get; }
        public GradingExecution Execution { get; }
        public AssessmentResponseEnvelopeV1 Response { get; }
        public RecordingExecutor Executor { get; }
        public RecordingSink Sink { get; }
        public GradingExecutionOrchestrator Orchestrator { get; }

        public static async Task<Fixture> CreateAsync(string family, string? field)
        {
            var context = new IdentityContext(new DbContextOptionsBuilder<IdentityContext>()
                .UseInMemoryDatabase($"CodeIdentity_{Guid.NewGuid()}").Options);
            var executor = new RecordingExecutor();
            var services = new ServiceCollection();
            services.AddAssessmentsModule();
            services.AddCodeGradingAdapter();
            services.AddSingleton<ICodeAssessmentExecutor>(executor);
            var provider = services.BuildServiceProvider();
            try
            {
                var authoring = new AssessmentAuthoringService(context,
                    provider.GetRequiredService<IAssessmentTypeAdapterResolver>(),
                    provider.GetRequiredService<IAssessmentExecutionPolicyResolver>(),
                    provider.GetRequiredService<IReviewStageHandlerResolver>(), new AIReviewProviderRegistry([]),
                    provider.GetServices<IReviewStageHandler>(), [], new AcademicOutboxWriter(context, []),
                    NullLogger<AssessmentAuthoringService>.Instance);
                var content = new ProgramContent
                {
                    Id = Guid.NewGuid(), ProgramId = Guid.NewGuid(), TenantId = Guid.NewGuid(),
                    Title = "Identity control", Slug = "identity-control", Type = ProgramContentType.Code,
                };
                context.Add(content);
                await context.SaveChangesAsync();
                var actor = Guid.NewGuid();
                var saved = await authoring.SaveDraftAsync(content.ProgramId, content.Id, actor,
                    new SaveAssessmentDraftRequest(content.Version, null, content.Title, content.Slug, null,
                        JsonSerializer.SerializeToElement(CodeExecutionConfigurationAdapterTests.Definition(family)),
                        Visibility.Public, true, null, EstimatedMinutesSource.Auto, ReviewMethods.AutomatedReview,
                        ScoreValue.FromUnits(5000)));
                saved.IsSuccess.Should().BeTrue(saved.Error.ToString());
                var assessment = await context.Set<Assessment>().SingleAsync();
                var prepared = await authoring.PrepareAsync(assessment.Id, actor, new PrepareAssessmentRevisionRequest(assessment.Version));
                prepared.IsSuccess.Should().BeTrue(prepared.Error.ToString());
                var original = await context.Set<AssessmentDefinitionRevision>().SingleAsync();
                var snapshot = JsonNode.Parse(original.ExecutionSnapshotCanonicalJson)?.AsObject()
                    ?? throw new InvalidOperationException("A valid prepared snapshot is required.");
                Mutate(snapshot, field);
                var source = snapshot["authoringSource"] ?? throw new InvalidOperationException("Authoring source is required.");
                // Construct a hash-valid immutable revision; rejection must be semantic, not corrupt bytes.
                var revision = AssessmentDefinitionRevision.Create(content.TenantId, assessment.Id, 2,
                    CanonicalJson.Serialize(JsonSerializer.SerializeToElement(source)),
                    CanonicalJson.Serialize(JsonSerializer.SerializeToElement(snapshot)), actor);
                revision.AuthoringSourceHash.Should().Be(Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(revision.AuthoringSourceCanonicalJson))));
                revision.ExecutionSnapshotHash.Should().Be(Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(revision.ExecutionSnapshotCanonicalJson))));
                var execution = GradingExecution.CreateOfficial(content.TenantId, revision.Id, Guid.NewGuid());
                context.AddRange(revision, execution);
                await context.SaveChangesAsync();
                var response = new AssessmentResponseEnvelopeV1(1, "coding-assignment", "code-files",
                    JsonSerializer.SerializeToElement(new { files = new Dictionary<string, object>
                    {
                        ["/home/user/main.cpp"] = new { content = "// SYNTHETIC-LEARNER", encoding = "text" },
                    } }));
                response = field switch
                {
                    "response-schema" => response with { SchemaVersion = 99 },
                    "response-content-type" => response with { ContentType = "unknown-content" },
                    "payload-schema" => response with { PayloadSchema = "unknown-schema" },
                    _ => response,
                };
                return new Fixture(context, provider, execution, response, executor, new RecordingSink());
            }
            catch
            {
                await provider.DisposeAsync();
                await context.DisposeAsync();
                throw;
            }
        }

        private static void Mutate(JsonObject snapshot, string? field)
        {
            switch (field)
            {
                case null or "response-schema" or "response-content-type" or "payload-schema": break;
                case "snapshot-schema": snapshot["schemaVersion"] = 99; break;
                case "content-type":
                    snapshot["authoringSource"]!["contentType"] = "unknown-content";
                    snapshot["itemProjections"]!["code"]!["source"]!["contentType"] = "unknown-content";
                    break;
                case "adapter-key": snapshot["manifest"]!["items"]![0]!["adapterKey"] = "unknown-adapter"; break;
                case "adapter-version": snapshot["manifest"]!["items"]![0]!["adapterVersion"] = "99"; break;
                case "handler-key": snapshot["manifest"]!["stages"]![0]!["handlerKey"] = "unknown-handler"; break;
                case "handler-version": snapshot["manifest"]!["stages"]![0]!["handlerVersion"] = "99"; break;
                case "definition-type": snapshot["itemProjections"]!["code"]!["definition"]!["Type"] = "unknown-definition"; break;
                case "definition-version": snapshot["itemProjections"]!["code"]!["definition"]!["Version"] = 99; break;
                case "definition-family": snapshot["itemProjections"]!["code"]!["definition"]!["ExerciseType"] = "unknown-family"; break;
                case "toolchain-version": snapshot["itemProjections"]!["code"]!["toolchain"]!["artifactVersion"] = "unknown"; break;
                case "toolchain-abi": snapshot["itemProjections"]!["code"]!["toolchain"]!["runtimeAbi"] = "unknown"; break;
                case "toolchain-digest": snapshot["itemProjections"]!["code"]!["toolchain"]!["toolchainLockHash"] = new string('b', 64); break;
                case "runtime": snapshot["itemProjections"]!["code"]!["definition"]!["Environment"]!["Runtime"] = "unknown"; break;
                default: throw new InvalidOperationException("Unknown identity test axis.");
            }
        }

        public async ValueTask DisposeAsync()
        {
            await Provider.DisposeAsync();
            await Context.DisposeAsync();
        }
    }

    private sealed class RecordingExecutor : ICodeAssessmentExecutor
    {
        public int Calls { get; private set; }
        public CodeToolchainIdentity? Toolchain { get; private set; }
        public Task<CodeExecutionReceipt> ExecuteAsync(CodingAssignmentContent definition, JsonElement files,
            CodeToolchainIdentity toolchain, CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            Calls++;
            Toolchain = toolchain;
            return Task.FromResult(new CodeExecutionReceipt(definition.Tests.Public.Concat(definition.Tests.Private)
                .Select(_ => CodeTestOutcome.Passed).ToArray(), new string('a', 64)));
        }
    }

    private sealed class RecordingSink : IGradingFinalizationSink
    {
        public int Calls { get; private set; }
        public Task OnFinalizedAsync(GradingExecution execution, GradeRound round, GradeResultV1 result,
            AssessmentExecutionSnapshotV1 snapshot, CancellationToken cancellationToken)
        {
            Calls++;
            return Task.CompletedTask;
        }
    }

    private sealed class IdentityContext(DbContextOptions<IdentityContext> options) : DbContext(options), IApplicationDbContext
    {
        public Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
            => Database.BeginTransactionAsync(cancellationToken);
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            new AssessmentsModelConfiguration().Configure(modelBuilder);
            new GradingPersistenceModelConfiguration().Configure(modelBuilder);
            modelBuilder.Entity<ProgramContent>(entity =>
            {
                entity.Ignore(value => value.Program);
                entity.Ignore(value => value.Parent);
                entity.Ignore(value => value.Children);
                entity.Ignore(value => value.ContentInteractions);
            });
        }
    }
}
