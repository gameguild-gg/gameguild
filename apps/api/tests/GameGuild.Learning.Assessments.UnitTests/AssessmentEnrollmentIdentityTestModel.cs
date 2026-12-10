using GameGuild.Learning.Courses;
using GameGuild.Learning.Enrollments;
using Microsoft.EntityFrameworkCore;

namespace GameGuild.Learning.Assessments.Tests;

internal static class AssessmentEnrollmentIdentityTestModel
{
    public static void Configure(ModelBuilder modelBuilder)
    {
        new EnrollmentConfiguration().Configure(modelBuilder.Entity<Enrollment>());
        modelBuilder.Entity<ProgramEnrollment>().Ignore(value => value.Program).Ignore(value => value.User);
        modelBuilder.Entity<ProgramUser>()
            .Ignore(value => value.Program).Ignore(value => value.User)
            .Ignore(value => value.ContentInteractions)
            .Ignore(value => value.ReceivedGrades).Ignore(value => value.GivenGrades)
            .Ignore(value => value.ProgramRatings);
    }
}
