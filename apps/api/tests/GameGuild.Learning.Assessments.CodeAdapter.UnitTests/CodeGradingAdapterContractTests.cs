using FluentAssertions;
using System.Text.Json;
using System.Text.Json.Nodes;
using GameGuild.Learning.Assessments.Grading.Abstractions;
using GameGuild.Learning.Assessments.Grading.Contracts;
using GameGuild.Learning.Courses;
using GameGuild.Learning.Assessments.CodeAdapter;
using GameGuild.Learning.Grading.Contracts;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace GameGuild.Learning.Assessments.CodeAdapter.Tests;

public sealed class CodeGradingAdapterContractTests
{
    [Theory]
    [InlineData("function")]
    [InlineData("standard-io")]
    public void AuthorOnlyDraft_CannotBecomeAnOfficialAssessmentDefinition(string family)
    {
        var draft = JsonNode.Parse(Definition().GetRawText())
            ?? throw new InvalidOperationException("The valid definition fixture is required.");
        draft["Type"] = "coding-authoring-draft";
        draft["ExerciseType"] = family;

        Action publish = () => Adapter().ProjectAuthoring(JsonSerializer.SerializeToElement(draft));

        publish.Should().Throw<JsonException>().WithMessage("*coding-assignment*");
    }

    [Fact]
    public void Module_ResolvesVersionedCodeAdapterForOfficialSubmissions()
    {
        var services = new ServiceCollection();
        services.AddAssessmentsModule();
        services.AddCodeGradingAdapter();
        using var provider = services.BuildServiceProvider();
        var resolver = provider.GetRequiredService<IAssessmentTypeAdapterResolver>();

        var adapter = resolver.ResolveForAuthoring(ProgramContentType.Code);

        adapter.ContentType.Should().Be("coding-assignment");
        adapter.SubmissionModalities.Should().Be(SubmissionModality.Code);
        resolver.Resolve(adapter.ContentType, adapter.Key, adapter.Version,
            ReviewExecutionContext.OfficialSubmission).Should().BeSameAs(adapter);
    }

    [Fact]
    public void Delivery_RedactsPrivateTestsAndFilesFromFrozenProjection()
    {
        var adapter = Adapter();
        var source = Definition();
        var projection = adapter.ProjectAuthoring(source);
        var delivery = adapter.GenerateDelivery(projection.Items.Single().PrivateProjection);

        projection.Content.GetRawText().Should().Contain("secret-result");
        projection.Items.Single().MaxScore.Should().Be(ScoreValue.FromUnits(10000));
        delivery.GetRawText().Should().NotContain("secret-result").And.NotContain("hidden.h");
        delivery.GetProperty("definition").GetProperty("Tests").GetProperty("Private").GetArrayLength().Should().Be(0);
        delivery.GetProperty("definition").GetProperty("Data").GetProperty("Files")
            .GetProperty("main.cpp").GetProperty("Content").GetString().Should().Be("int main(){return 0;}");
    }

    [Fact]
    public void Projection_FreezesTheExecutableToolchainWithoutExposingItAsLearnerContent()
    {
        var adapter = Adapter();
        var projection = adapter.ProjectAuthoring(Definition()).Items.Single().PrivateProjection;
        JsonSerializer.Deserialize<CodeToolchainIdentity>(projection.GetProperty("toolchain"), GradingJson.Options)
            .Should().Be(CodeToolchainIdentity.Current);
        adapter.GenerateDelivery(projection).TryGetProperty("toolchain", out _).Should().BeFalse();
    }

    [Fact]
    public async Task WorkerOutput_IsBoundedInUtf8BytesAndCancelsTheOwnedRequestImmediately()
    {
        using var deadline = new CancellationTokenSource();
        using var output = new MemoryStream(System.Text.Encoding.UTF8.GetBytes(new string('é', 11)));
        Func<Task> read = async () => await CodeGradingWorker.ReadBoundedAsync(output, 20, deadline);
        await read.Should().ThrowAsync<InvalidOperationException>().WithMessage("*byte budget*");
        deadline.IsCancellationRequested.Should().BeTrue();
    }

    [Fact]
    public async Task WorkerOutput_ReturnsValidUtf8WithinItsBudget()
    {
        using var deadline = new CancellationTokenSource();
        using var output = new MemoryStream(System.Text.Encoding.UTF8.GetBytes("frozen éxecution"));
        (await CodeGradingWorker.ReadBoundedAsync(output, 30, deadline)).Should().Be("frozen éxecution");
        deadline.IsCancellationRequested.Should().BeFalse();
    }

    [Fact]
    public void Authoring_RejectsNullFilesAndNullTestsAsInvalidContent()
    {
        var invalidFile = System.Text.Json.Nodes.JsonNode.Parse(Definition().GetRawText())!;
        invalidFile["Data"]!["Files"]!["main.cpp"] = null;
        Action file = () => Adapter().ProjectAuthoring(JsonSerializer.SerializeToElement(invalidFile));
        file.Should().Throw<JsonException>();
        var invalidTest = System.Text.Json.Nodes.JsonNode.Parse(Definition().GetRawText())!;
        invalidTest["Tests"]!["Public"]![0] = null;
        Action test = () => Adapter().ProjectAuthoring(JsonSerializer.SerializeToElement(invalidTest));
        test.Should().Throw<JsonException>();
    }

    [Theory]
    [InlineData("../hidden.h")]
    [InlineData("/etc/passwd")]
    [InlineData("C:/secret")]
    [InlineData("/home/user/../hidden.h")]
    [InlineData("main\\other.cpp")]
    [InlineData("functional_0_test.cpp")]
    public void Decoder_RejectsUnsafeOrHarnessPaths(string path)
    {
        Action action = () => Decode(new Dictionary<string, object> { [path] = File("x") });
        action.Should().Throw<JsonException>();
    }

    [Theory]
    [InlineData("hidden.h")]
    [InlineData("/home/user/hidden.h")]
    [InlineData("/user/hidden.h")]
    [InlineData("readonly.h")]
    [InlineData("new.cpp")]
    public void Decoder_RejectsPrivateImmutableAndUnapprovedNewFiles(string path)
    {
        Action action = () => Decode(new Dictionary<string, object> { [path] = File("override") });
        action.Should().Throw<JsonException>();
    }

    [Fact]
    public void Decoder_AcceptsTextDeltaAndRejectsClientScoresAndAliasedFiles()
    {
        Decode(new Dictionary<string, object> { ["/user/main.cpp"] = File("return 5;") })
            .GetProperty("files").GetProperty("/user/main.cpp").GetProperty("content").GetString().Should().Be("return 5;");
        Action aliases = () => Decode(new Dictionary<string, object>
        {
            ["main.cpp"] = File("one"), ["/home/user/main.cpp"] = File("two"),
        });
        aliases.Should().Throw<JsonException>();
        var projection = Adapter().ProjectAuthoring(Definition()).Items.Select(item => item.PrivateProjection).ToArray();
        Action forged = () => Adapter().DecodeResponse(Envelope(new { files = new { }, score = 100 }), projection);
        forged.Should().Throw<JsonException>();
    }

    [Fact]
    public void Decoder_RejectsOversizedResponsesAndNonTextEncoding()
    {
        Action large = () => Decode(new Dictionary<string, object> { ["main.cpp"] = File(new string('x', 2_000_001)) });
        large.Should().Throw<JsonException>();
        Action binary = () => Decode(new Dictionary<string, object> { ["main.cpp"] = new { content = "WA==", encoding = "base64" } });
        binary.Should().Throw<JsonException>();
    }

    [Fact]
    public void Decoder_RejectsNonStringEncodingAsAnInvalidResponse()
    {
        Action numeric = () => Decode(new Dictionary<string, object> { ["main.cpp"] = new { content = "source", encoding = 1 } });
        numeric.Should().Throw<JsonException>();
    }

    [Fact]
    public async Task Review_UsesFrozenWeightsAndTrustedReceiptAndRedactsPrivateFeedback()
    {
        var executor = new RecordingExecutor([true, false]);
        var adapter = new CodeAssessmentTypeAdapter(executor);
        var projection = adapter.ProjectAuthoring(Definition()).Items.Single().PrivateProjection;
        var result = await adapter.EvaluateDeterministicAsync(new DeterministicReviewRequest([projection],
            new AssessmentExecutionDeliveryV1(1, Guid.NewGuid(), new string('a', 64), [],
                new Dictionary<string, AssessmentExecutionDeliveryItemV1>()),
            Decode(new Dictionary<string, object> { ["main.cpp"] = File("source") }),
            CodeAssessmentContracts.HandlerKey, CodeAssessmentContracts.Version), CancellationToken.None);

        result.Score.Should().Be(ScoreValue.FromUnits(2500));
        result.MaxScore.Should().Be(ScoreValue.FromUnits(10000));
        result.Items.Should().ContainSingle().Which.EvidenceRefs.Should().ContainSingle();
        JsonSerializer.Serialize(result).Should().NotContain("secret-result");
        executor.CapturedDefinition!.Tests.Private.Single().Weight.Should().Be(3);
        executor.Files.GetProperty("main.cpp").GetProperty("content").GetString().Should().Be("source");
    }

    [Fact]
    public async Task Review_RejectsPartialReceiptsAndHonorsCancellation()
    {
        var projection = Adapter().ProjectAuthoring(Definition()).Items.Single().PrivateProjection;
        var request = new DeterministicReviewRequest([projection],
            new AssessmentExecutionDeliveryV1(1, Guid.NewGuid(), new string('a', 64), [],
                new Dictionary<string, AssessmentExecutionDeliveryItemV1>()),
            Decode(new Dictionary<string, object>()), CodeAssessmentContracts.HandlerKey, CodeAssessmentContracts.Version);
        Func<Task> partial = async () => await new CodeAssessmentTypeAdapter(new RecordingExecutor([true]))
            .EvaluateDeterministicAsync(request, CancellationToken.None);
        await partial.Should().ThrowAsync<InvalidOperationException>();
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();
        Func<Task> cancelled = async () => await new CodeAssessmentTypeAdapter(new RecordingExecutor([true, true]))
            .EvaluateDeterministicAsync(request, cancellation.Token);
        await cancelled.Should().ThrowAsync<OperationCanceledException>();
    }

    [Fact]
    public void Module_RegistersOnlyTheCanonicalAdapterAndHandler()
    {
        var services = new ServiceCollection();
        services.AddAssessmentsModule();
        services.AddCodeGradingAdapter();
        using var provider = services.BuildServiceProvider();
        var adapters = provider.GetRequiredService<IAssessmentTypeAdapterResolver>();
        var handlers = provider.GetRequiredService<IReviewStageHandlerResolver>();
        var current = adapters.ResolveForAuthoring(ProgramContentType.Code);
        current.Version.Should().Be("1");
        current.IsCurrentForAuthoring.Should().BeTrue();
        current.ReviewHandlers[ReviewMethod.AutomatedReview].Version.Should().Be("1");
        handlers.Resolve(ReviewMethod.AutomatedReview, CodeAssessmentContracts.HandlerKey, "1",
            ReviewExecutionContext.OfficialSubmission).Version.Should().Be("1");
        foreach (var (contentType, key, version) in new[]
        {
            (current.ContentType, current.Key, "2"),
            (current.ContentType, "unknown-adapter", "1"),
            ("unknown-content", current.Key, "1"),
        })
        {
            Action unknown = () => adapters.Resolve(contentType, key, version, ReviewExecutionContext.OfficialSubmission);
            unknown.Should().Throw<InvalidOperationException>();
        }
        foreach (var (key, version) in new[] { (CodeAssessmentContracts.HandlerKey, "2"), ("unknown-handler", "1") })
        {
            Action unknown = () => handlers.Resolve(ReviewMethod.AutomatedReview, key, version,
                ReviewExecutionContext.OfficialSubmission);
            unknown.Should().Throw<InvalidOperationException>();
        }
    }

    [Theory]
    [InlineData("function", "version")]
    [InlineData("function", "abi")]
    [InlineData("function", "digest")]
    [InlineData("standard-io", "version")]
    [InlineData("standard-io", "abi")]
    [InlineData("standard-io", "digest")]
    public async Task Review_RejectsAnotherToolchainBeforeInvokingTheExecutor(string family, string field)
    {
        var executor = new RecordingExecutor([true, false]);
        var adapter = new CodeAssessmentTypeAdapter(executor);
        var projection = adapter.ProjectAuthoring(CodePublicationMetadataTests.Definition(family)).Items.Single().PrivateProjection;
        var altered = System.Text.Json.Nodes.JsonNode.Parse(projection.GetRawText())!;
        var toolchain = field switch
        {
            "version" => CodeToolchainIdentity.Current with { ArtifactVersion = "other" },
            "abi" => CodeToolchainIdentity.Current with { RuntimeAbi = "other" },
            "digest" => CodeToolchainIdentity.Current with { ToolchainLockHash = new string('b', 64) },
            _ => throw new InvalidOperationException("Unknown identity control."),
        };
        altered["toolchain"] = JsonSerializer.SerializeToNode(
            toolchain, GradingJson.Options);

        Func<Task> review = async () => await adapter.EvaluateDeterministicAsync(new DeterministicReviewRequest(
            [JsonSerializer.SerializeToElement(altered, GradingJson.Options)],
            new AssessmentExecutionDeliveryV1(1, Guid.NewGuid(), new string('a', 64), [],
                new Dictionary<string, AssessmentExecutionDeliveryItemV1>()),
            Decode(new Dictionary<string, object> { ["main.cpp"] = File("source") }),
            CodeAssessmentContracts.HandlerKey, "1"), CancellationToken.None);
        await review.Should().ThrowAsync<InvalidOperationException>().WithMessage("*frozen version*");
        executor.CapturedDefinition.Should().BeNull();
    }

    [Theory]
    [InlineData("function", "key")]
    [InlineData("function", "version")]
    [InlineData("standard-io", "key")]
    [InlineData("standard-io", "version")]
    public async Task Review_RejectsAnotherHandlerVersionBeforeInvokingTheExecutor(string family, string field)
    {
        var executor = new RecordingExecutor([true, true]);
        var adapter = new CodeAssessmentTypeAdapter(executor);
        var projection = adapter.ProjectAuthoring(CodePublicationMetadataTests.Definition(family)).Items.Single().PrivateProjection;
        Func<Task> review = async () => await adapter.EvaluateDeterministicAsync(new DeterministicReviewRequest([projection],
            new AssessmentExecutionDeliveryV1(1, Guid.NewGuid(), new string('a', 64), [],
                new Dictionary<string, AssessmentExecutionDeliveryItemV1>()),
            Decode(new Dictionary<string, object>()), field == "key" ? "unknown-handler" : CodeAssessmentContracts.HandlerKey,
            field == "version" ? "2" : "1"), CancellationToken.None);
        await review.Should().ThrowAsync<InvalidOperationException>().WithMessage("*handler binding is invalid*");
        executor.CapturedDefinition.Should().BeNull();
    }

    private static CodeAssessmentTypeAdapter Adapter() => new(new UnconfiguredCodeAssessmentExecutor());
    private static object File(string content) => new { content, encoding = "text" };
    private static AssessmentResponseEnvelopeV1 Envelope(object payload) =>
        new(1, CodeAssessmentContracts.ContentType, CodeAssessmentContracts.PayloadSchema, JsonSerializer.SerializeToElement(payload));
    private static JsonElement Decode(Dictionary<string, object> files)
    {
        var adapter = Adapter();
        return adapter.DecodeResponse(Envelope(new { files }),
            adapter.ProjectAuthoring(Definition()).Items.Select(item => item.PrivateProjection).ToArray());
    }
    private static JsonElement Definition() => JsonSerializer.SerializeToElement(new CodingAssignmentContent
    {
        ExerciseType = "standard-io",
        Environment = new CodingEnvironment { Language = "cpp", Tools = "clang" },
        Data = new WorkspaceData { Files = new Dictionary<string, BundleFileMeta>
        {
            ["main.cpp"] = new() { Content = "int main(){return 0;}" },
            ["hidden.h"] = new() { Content = "secret-result", Visibility = "Private", Modifiable = false },
            ["readonly.h"] = new() { Content = "immutable", Modifiable = false },
        } },
        Tests = new TestSuite
        {
            Public = [new StandardTest { Stdout = "public-result", Weight = 1 }],
            Private = [new StandardTest { Stdout = "secret-result", Weight = 3 }],
        },
        Grading = new GradingConfig { MaxScore = 100 },
    });

    private sealed class RecordingExecutor(IReadOnlyList<bool> passed, CodeToolchainIdentity? expectedToolchain = null) : ICodeAssessmentExecutor
    {
        public CodingAssignmentContent? CapturedDefinition { get; private set; }
        public JsonElement Files { get; private set; }
        public Task<CodeExecutionReceipt> ExecuteAsync(CodingAssignmentContent definition, JsonElement files, CodeToolchainIdentity toolchain,
            CancellationToken cancellationToken)
        {
            cancellationToken.ThrowIfCancellationRequested();
            CapturedDefinition = definition;
            toolchain.Should().Be(expectedToolchain ?? CodeToolchainIdentity.Current);
            Files = files.Clone();
            return Task.FromResult(new CodeExecutionReceipt(passed.Select(value => value ? CodeTestOutcome.Passed : CodeTestOutcome.WrongAnswer).ToArray(), new string('a', 64)));
        }
    }
}
