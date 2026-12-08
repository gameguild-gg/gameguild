using GameGuild.Learning.Courses;
using Program = GameGuild.Learning.Courses.Program;

namespace GameGuild.Learning.Workspaces.UnitTests;

internal sealed class TestCourseAccessEvaluator : ICourseAccessEvaluator
{
    public Task<CourseAccessCapabilities> GetCapabilitiesAsync(Guid courseId, CancellationToken cancellationToken = default)
        => Task.FromResult(new CourseAccessCapabilities(courseId, true, true, false, true, true, false, false, false));

    public Task<CourseAccessCapabilities> GetCapabilitiesAsync(Program program, CancellationToken cancellationToken = default)
        => GetCapabilitiesAsync(program.Id, cancellationToken);
}
