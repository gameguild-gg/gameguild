using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using FluentAssertions;
using GameGuild.Learning.Assessments.CodeAdapter;
using GameGuild.Learning.Assessments.Grading.Abstractions;
using GameGuild.Learning.Assessments.Grading.Contracts;
using GameGuild.Learning.Courses;
using GameGuild.Learning.Grading.Contracts;
using Xunit;

namespace GameGuild.Learning.Assessments.CodeAdapter.Tests;

public sealed class CodeExecutionOutcomeTests
{
    [Theory]
    [InlineData("passed", CodeTestOutcome.Passed)]
    [InlineData("wrong-answer", CodeTestOutcome.WrongAnswer)]
    [InlineData("compile-error", CodeTestOutcome.CompileError)]
    [InlineData("link-error", CodeTestOutcome.LinkError)]
    [InlineData("runtime-error", CodeTestOutcome.RuntimeError)]
    public void Receipt_PreservesTheClosedStudentCategoryAndExactBytes(string category, CodeTestOutcome expected)
    {
        var output = Receipt(category);
        var receipt = CodeGradingWorker.ReadExecutionReceipt(output, new string('a', 64), 2);
        receipt.Outcomes.Should().Equal(expected, expected);
        receipt.ReceiptHash.Should().Be(Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(output))));
    }

    [Theory]
    [InlineData("cancelled")]
    [InlineData("worker-unavailable")]
    [InlineData("infrastructure-error")]
    [InlineData("unknown")]
    [InlineData("PRIVATE-CANARY")]
    public void Receipt_RefusesNonStudentAndUnknownCategoriesWithoutEchoingThem(string category)
    {
        Action read = () => CodeGradingWorker.ReadExecutionReceipt(Receipt(category), new string('a', 64), 2);
        read.Should().Throw<InvalidOperationException>().Which.Message.Should().NotContain("PRIVATE-CANARY");
    }

    [Theory]
    [InlineData("request")]
    [InlineData("schema")]
    [InlineData("manifest")]
    [InlineData("count")]
    [InlineData("empty")]
    [InlineData("boolean-only")]
    [InlineData("additional-passed")]
    [InlineData("private-diagnostics")]
    public void Receipt_RefusesAlteredIncompleteAndBooleanOnlyEvidence(string mutation)
    {
        var body = JsonNode.Parse(Receipt("passed"))!.AsObject();
        if (mutation == "request") body["requestHash"] = new string('c', 64);
        if (mutation == "schema") body["schemaVersion"] = 2;
        if (mutation == "manifest") body["manifestHash"] = "invalid";
        if (mutation == "count") body["outcomes"] = new JsonArray("passed");
        if (mutation == "empty") body["outcomes"] = new JsonArray();
        if (mutation == "boolean-only") body.Remove("outcomes");
        if (mutation is "boolean-only" or "additional-passed") body["passed"] = new JsonArray(true, true);
        if (mutation == "private-diagnostics") body["diagnostic"] = "PRIVATE-CANARY";

        Action read = () => CodeGradingWorker.ReadExecutionReceipt(body.ToJsonString(), new string('a', 64), 2);
        read.Should().Throw<InvalidOperationException>().Which.Message.Should().NotContain("PRIVATE-CANARY");
    }

    [Theory]
    [InlineData("function", CodeTestOutcome.Passed, "Code tests completed by the trusted grading worker.")]
    [InlineData("standard-io", CodeTestOutcome.Passed, "Code tests completed by the trusted grading worker.")]
    [InlineData("function", CodeTestOutcome.WrongAnswer, "test expectations")]
    [InlineData("standard-io", CodeTestOutcome.WrongAnswer, "test expectations")]
    [InlineData("function", CodeTestOutcome.CompileError, "Compilation error")]
    [InlineData("standard-io", CodeTestOutcome.CompileError, "Compilation error")]
    [InlineData("function", CodeTestOutcome.LinkError, "Linking error")]
    [InlineData("standard-io", CodeTestOutcome.LinkError, "Linking error")]
    [InlineData("function", CodeTestOutcome.RuntimeError, "Runtime error")]
    [InlineData("standard-io", CodeTestOutcome.RuntimeError, "Runtime error")]
    public async Task Review_KeepsStudentFailuresIdentifiableAndFeedbackPrivate(string family, CodeTestOutcome outcome, string feedback)
    {
        var executor = new OutcomeExecutor(_ => Task.FromResult(new CodeExecutionReceipt([outcome, outcome], new string('a', 64))));
        var result = await Evaluate(family, executor, CancellationToken.None);
        result.Score.Should().Be(outcome == CodeTestOutcome.Passed ? result.MaxScore : ScoreValue.FromUnits(0));
        result.Feedback.Should().Contain(feedback);
        result.Items.Single().Feedback.Should().Be(result.Feedback);
        result.Items.Single().EvidenceRefs.Should().ContainSingle();
        JsonSerializer.Serialize(result).Should().NotContain("SYNTHETIC-").And.NotContain("private").And.NotContain("main.cpp");
        executor.Calls.Should().Be(1);
    }

    [Theory]
    [InlineData("function")]
    [InlineData("standard-io")]
    public async Task Review_UnavailableExecutionHasNoAcademicResultAndDoesNotLoseItsFailure(string family)
    {
        var unavailable = new InvalidOperationException("Worker unavailable.");
        var executor = new OutcomeExecutor(_ => Task.FromException<CodeExecutionReceipt>(unavailable));
        Func<Task> review = async () => await Evaluate(family, executor, CancellationToken.None);
        (await review.Should().ThrowAsync<InvalidOperationException>()).Which.Should().BeSameAs(unavailable);
        executor.Calls.Should().Be(1);
    }

    [Theory]
    [InlineData("function")]
    [InlineData("standard-io")]
    public async Task Review_CancellationWhileTheExecutorCompletesCannotProduceAGrade(string family)
    {
        using var cancellation = new CancellationTokenSource();
        var executor = new OutcomeExecutor(_ =>
        {
            cancellation.Cancel();
            return Task.FromResult(new CodeExecutionReceipt([CodeTestOutcome.Passed, CodeTestOutcome.Passed], new string('a', 64)));
        });
        Func<Task> review = async () => await Evaluate(family, executor, cancellation.Token);
        await review.Should().ThrowAsync<OperationCanceledException>();
    }

    [Theory]
    [InlineData("function")]
    [InlineData("standard-io")]
    public async Task Review_RefusesAnUnknownInternalOutcomeInsteadOfAwardingZero(string family)
    {
        var executor = new OutcomeExecutor(_ => Task.FromResult(new CodeExecutionReceipt([(CodeTestOutcome)999, CodeTestOutcome.Passed], new string('a', 64))));
        Func<Task> review = async () => await Evaluate(family, executor, CancellationToken.None);
        await review.Should().ThrowAsync<InvalidOperationException>();
    }

    private static string Receipt(string outcome) => JsonSerializer.Serialize(new
    {
        schemaVersion = 1,
        requestHash = new string('a', 64),
        manifestHash = new string('b', 64),
        outcomes = new[] { outcome, outcome },
    });

    private static async Task<GradeResultV1> Evaluate(string family, ICodeAssessmentExecutor executor, CancellationToken cancellationToken)
    {
        var adapter = new CodeAssessmentTypeAdapter(executor);
        var projection = adapter.ProjectAuthoring(CodePublicationMetadataTests.Definition(family)).Items.Single().PrivateProjection;
        var response = adapter.DecodeResponse(new AssessmentResponseEnvelopeV1(1, "coding-assignment", "code-files",
            JsonSerializer.SerializeToElement(new { files = new Dictionary<string, object>() })), [projection]);
        return await adapter.EvaluateDeterministicAsync(new DeterministicReviewRequest([projection],
            new AssessmentExecutionDeliveryV1(1, Guid.NewGuid(), new string('a', 64), [], new Dictionary<string, AssessmentExecutionDeliveryItemV1>()),
            response, CodeAssessmentContracts.HandlerKey, CodeAssessmentContracts.Version), cancellationToken);
    }

    private sealed class OutcomeExecutor(Func<CancellationToken, Task<CodeExecutionReceipt>> execute) : ICodeAssessmentExecutor
    {
        public int Calls { get; private set; }

        public Task<CodeExecutionReceipt> ExecuteAsync(CodingAssignmentContent definition, JsonElement files, CodeToolchainIdentity toolchain, CancellationToken cancellationToken)
        {
            Calls++;
            return execute(cancellationToken);
        }
    }
}
