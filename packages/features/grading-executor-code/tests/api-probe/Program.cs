using System.Text.Json;
using System.Text.Json.Serialization;
using GameGuild.Learning.Assessments.CodeAdapter;
using GameGuild.Learning.Courses;
using Microsoft.Extensions.Options;

try
{
    if (args.Length != 5)
    {
        throw new ArgumentException("The probe requires deployment-owned paths.");
    }

    using var request = JsonDocument.Parse(await Console.In.ReadToEndAsync());
    var root = request.RootElement;
    var definition = root.GetProperty("definition").Deserialize<CodingAssignmentContent>(CodeAssessmentContracts.ContentJson)
        ?? throw new JsonException("A definition is required.");
    var json = new JsonSerializerOptions(JsonSerializerDefaults.Web);
    json.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.KebabCaseLower));
    var toolchain = root.GetProperty("toolchain").Deserialize<CodeToolchainIdentity>(json)
        ?? throw new JsonException("A toolchain identity is required.");
    using var worker = new CodeGradingWorker(Options.Create(new CodeGradingWorkerOptions
    {
        NodeExecutable = args[0],
        ScriptPath = args[1],
        RuntimeDirectory = args[2],
        CdnDirectory = args[3],
        BrowserChannel = args[4] == "bundled" ? null : args[4],
    }));
    var receipt = await worker.ExecuteAsync(definition, root.GetProperty("files"), toolchain, CancellationToken.None);
    Console.WriteLine(JsonSerializer.Serialize(receipt, json));
    return 0;
}
catch (Exception exception) when (exception is JsonException or InvalidOperationException or ArgumentException)
{
    Console.Error.WriteLine("Packaged executor probe refused execution.");
    return 1;
}
