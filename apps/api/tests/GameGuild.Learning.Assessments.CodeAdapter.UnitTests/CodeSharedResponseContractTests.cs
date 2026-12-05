using System.Text.Json;
using System.Text.Json.Nodes;
using FluentAssertions;
using GameGuild.Learning.Assessments.CodeAdapter;
using GameGuild.Learning.Assessments.Grading.Contracts;
using GameGuild.Learning.Assessments.Grading.Runtime;
using GameGuild.Learning.Courses;
using Xunit;

namespace GameGuild.Learning.Assessments.CodeAdapter.Tests;

public sealed class CodeSharedResponseContractTests
{
    private static readonly JsonElement Fixture = ReadFixture();

    public static TheoryData<string, string> AcceptedCases => Cases("accepted");
    public static TheoryData<string, string> DefinitionRejectedCases => Cases("definitionRejected");
    public static TheoryData<string, string> IdentityRejectedCases => Cases("identityRejected");
    public static TheoryData<string, string> ResponseRejectedCases => Cases("responseRejected");

    [Theory]
    [MemberData(nameof(AcceptedCases))]
    [Trait("CodingCaseId", "CG-CONTRACT-PARITY-001")]
    public void SharedResponse_PreservesExactCanonicalText(string family, string caseId)
    {
        var adapter = new CodeAssessmentTypeAdapter(new UnconfiguredCodeAssessmentExecutor());
        var frozen = adapter.ProjectAuthoring(Definition(family)).Items.Select(item => item.PrivateProjection).ToArray();
        var row = Case("accepted", caseId);

        var response = adapter.DecodeResponse(Envelope(row), frozen);

        var files = response.GetProperty("files").EnumerateObject().ToDictionary(
            file => CodeAssessmentTypeAdapter.CanonicalFilePath(file.Name), file => file.Value.Clone(), StringComparer.Ordinal);
        CanonicalJson.Serialize(JsonSerializer.SerializeToElement(files))
            .Should().Be(CanonicalJson.Serialize(row.GetProperty("expectedFiles")));
    }

    [Theory]
    [MemberData(nameof(DefinitionRejectedCases))]
    [Trait("CodingCaseId", "CG-CONTRACT-IDENTITY-001")]
    public void SharedDefinition_RejectsUnknownIdentity(string family, string caseId)
    {
        var adapter = new CodeAssessmentTypeAdapter(new UnconfiguredCodeAssessmentExecutor());
        var source = JsonNode.Parse(Definition(family).GetRawText())?.AsObject()
            ?? throw new InvalidOperationException("The shared authored definition is required.");
        foreach (var change in Case("definitionRejected", caseId).GetProperty("overrides").EnumerateObject())
        {
            source[change.Name] = JsonNode.Parse(change.Value.GetRawText());
        }

        Action publish = () => adapter.ProjectAuthoring(JsonSerializer.SerializeToElement(source));

        publish.Should().Throw<JsonException>().Which.Message.Should().NotContain("SYNTHETIC-");
    }

    [Theory]
    [MemberData(nameof(IdentityRejectedCases))]
    [Trait("CodingCaseId", "CG-CONTRACT-IDENTITY-001")]
    public void SharedResponse_RejectsUnknownEnvelopeIdentity(string family, string caseId)
    {
        Reject(family, Case("identityRejected", caseId));
    }

    [Theory]
    [MemberData(nameof(ResponseRejectedCases))]
    [Trait("CodingCaseId", "CG-PROJECTION-PRIVATE-001")]
    public void SharedResponse_RejectsProtectedFilesAndInjectedValues(string family, string caseId)
    {
        Reject(family, Case("responseRejected", caseId));
    }

    private static void Reject(string family, JsonElement row)
    {
        var adapter = new CodeAssessmentTypeAdapter(new UnconfiguredCodeAssessmentExecutor());
        var frozen = adapter.ProjectAuthoring(Definition(family)).Items.Select(item => item.PrivateProjection).ToArray();

        Action decode = () => adapter.DecodeResponse(Envelope(row), frozen);

        decode.Should().Throw<JsonException>().Which.Message.Should().NotContain("SYNTHETIC-");
    }

    private static JsonElement Definition(string family)
    {
        var source = CodePublicationMetadataTests.Definition(family).Deserialize<CodingAssignmentContent>(CodeAssessmentContracts.ContentJson)
            ?? throw new InvalidOperationException("The shared authored definition is required.");
        var files = new Dictionary<string, BundleFileMeta>(source.Data.Files, StringComparer.Ordinal);
        foreach (var file in Fixture.GetProperty("authoredFiles").EnumerateObject())
        {
            files.Add(file.Name, file.Value.Deserialize<BundleFileMeta>(CodeAssessmentContracts.ContentJson)
                ?? throw new InvalidOperationException("The shared protected file is required."));
        }
        return JsonSerializer.SerializeToElement(source with { Data = source.Data with { Files = files } }, CodeAssessmentContracts.ContentJson);
    }

    private static AssessmentResponseEnvelopeV1 Envelope(JsonElement row) =>
        row.GetProperty("envelope").Deserialize<AssessmentResponseEnvelopeV1>(GradingJson.Options)
        ?? throw new InvalidOperationException("The shared response envelope is required.");

    private static JsonElement Case(string section, string id) => Fixture.GetProperty(section)
        .EnumerateArray().Single(row => row.GetProperty("id").GetString() == id);

    private static TheoryData<string, string> Cases(string section)
    {
        var cases = new TheoryData<string, string>();
        foreach (var family in new[] { "function", "standard-io" })
        {
            foreach (var row in Fixture.GetProperty(section).EnumerateArray())
            {
                cases.Add(family, row.GetProperty("id").GetString()
                    ?? throw new InvalidOperationException("The shared case ID is required."));
            }
        }
        return cases;
    }

    private static JsonElement ReadFixture()
    {
        using var stream = typeof(CodeSharedResponseContractTests).Assembly.GetManifestResourceStream(
            "GameGuild.Coding.Fixtures.code-response-cases.json")
            ?? throw new InvalidOperationException("The shared response corpus is required.");
        using var document = JsonDocument.Parse(stream);
        return document.RootElement.Clone();
    }
}
