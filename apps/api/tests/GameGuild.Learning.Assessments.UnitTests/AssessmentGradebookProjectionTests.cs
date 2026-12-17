using FluentAssertions;
using GameGuild.Learning.Assessments.Grading.Persistence;
using GameGuild.Learning.Assessments.Grading.Runtime;
using GameGuild.Learning.Grading.Contracts;
using GameGuild.Learning.Courses;
using GameGuild.Learning.Enrollments;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Xunit;

namespace GameGuild.Learning.Assessments.Tests;

public sealed class AssessmentGradebookProjectionTests
{
    [Theory]
    [InlineData(0, 0, 7500)]
    [InlineData(0, 1, 7500)]
    [InlineData(0, 2, 7500)]
    [InlineData(1, 0, 7500)]
    [InlineData(1, 1, 7500)]
    [InlineData(1, 2, 7500)]
    [InlineData(2, 0, 7500)]
    [InlineData(2, 1, 7500)]
    [InlineData(2, 2, 7500)]
    [InlineData(0, 2, 0)]
    [InlineData(1, 0, 0)]
    [InlineData(2, 1, 0)]
    public async Task Projection_ResolvesRelatedCourseMembershipsWithoutDuplicatingAcademicEntries(
        int requestedMembership,
        int storedMembership,
        int scoreUnits)
    {
        await using var context = ProjectionTestContext.Create();
        var courseId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var memberships = AddMemberships(context, courseId, userId);
        var groupId = Guid.NewGuid();
        var entry = Entry(courseId, memberships[storedMembership], groupId, scoreUnits, 10000, 10000);
        context.Add(entry);
        await context.SaveChangesAsync();
        var service = new AssessmentGradebookProjectionService(context, new AcademicOutboxWriter(context, []));

        var projection = await service.GetCourseProjectionAsync(courseId, memberships[requestedMembership], learnerView: false);

        projection.EnrollmentId.Should().Be(memberships[requestedMembership]);
        projection.CoursePercentUnits.Should().Be(scoreUnits);
        var contribution = projection.Groups.Should().ContainSingle().Subject.Assessments.Should().ContainSingle().Subject;
        contribution.AssessmentId.Should().Be(entry.AssessmentId);
        contribution.SubmissionId.Should().Be(entry.SubmissionId);
        contribution.GradeRoundId.Should().Be(entry.GradeRoundId);
        contribution.EffectiveScore.Units.Should().Be(scoreUnits);
        contribution.CapturedMaxScore.Units.Should().Be(10000);
        (await context.Set<AssessmentGradebookEntry>().CountAsync()).Should().Be(1);
        (await context.Set<AcademicOutboxMessage>().CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Projection_RelatedMembershipsRetainWithholdingInsteadOfReturningAnEmptyZero()
    {
        await using var context = ProjectionTestContext.Create();
        var courseId = Guid.NewGuid();
        var memberships = AddMemberships(context, courseId, Guid.NewGuid());
        context.Add(Entry(courseId, memberships[2], Guid.NewGuid(), 10000, 10000, 10000));
        await context.SaveChangesAsync();
        var service = new AssessmentGradebookProjectionService(context, new AcademicOutboxWriter(context, []));

        var projection = await service.GetCourseProjectionAsync(courseId, memberships[0], learnerView: true);

        projection.LearnerVisible.Should().BeFalse();
        projection.HasWithheldContribution.Should().BeTrue();
        projection.CoursePercentUnits.Should().BeNull();
        projection.Groups.Should().BeEmpty();
    }

    [Fact]
    public async Task Projection_RelatedMembershipsCannotMixAnotherLearnerOrCourse()
    {
        await using var context = ProjectionTestContext.Create();
        var courseId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var own = AddMemberships(context, courseId, userId);
        var otherLearner = AddMemberships(context, courseId, Guid.NewGuid());
        var otherCourse = Guid.NewGuid();
        var sameLearnerElsewhere = AddMemberships(context, otherCourse, userId);
        var groupId = Guid.NewGuid();
        var entry = Entry(courseId, own[2], groupId, 7500, 10000, 10000);
        context.AddRange(entry,
            Entry(courseId, otherLearner[2], groupId, 0, 10000, 10000),
            Entry(otherCourse, sameLearnerElsewhere[2], Guid.NewGuid(), 10000, 10000, 10000));
        await context.SaveChangesAsync();
        var service = new AssessmentGradebookProjectionService(context, new AcademicOutboxWriter(context, []));

        var projection = await service.GetCourseProjectionAsync(courseId, own[0], learnerView: false);

        projection.CoursePercentUnits.Should().Be(7500);
        projection.Groups.Should().ContainSingle().Subject.Assessments.Should().ContainSingle()
            .Which.SubmissionId.Should().Be(entry.SubmissionId);
    }

    [Fact]
    public async Task Projection_RejectsAnAmbiguousMembershipOwner()
    {
        await using var context = ProjectionTestContext.Create();
        var courseId = Guid.NewGuid();
        var memberships = AddMemberships(context, courseId, Guid.NewGuid());
        var collision = Enrollment.Create(courseId, Guid.NewGuid());
        collision.Id = memberships[2];
        context.Add(collision);
        await context.SaveChangesAsync();
        var service = new AssessmentGradebookProjectionService(context, new AcademicOutboxWriter(context, []));

        var read = () => service.GetCourseProjectionAsync(courseId, memberships[2], learnerView: false);

        await read.Should().ThrowAsync<InvalidOperationException>().WithMessage("*membership*");
    }

    [Fact]
    public async Task Projection_RejectsDuplicateAssessmentContributionsAcrossRelatedMemberships()
    {
        await using var context = ProjectionTestContext.Create();
        var courseId = Guid.NewGuid();
        var memberships = AddMemberships(context, courseId, Guid.NewGuid());
        var entry = Entry(courseId, memberships[2], Guid.NewGuid(), 7500, 10000, 10000);
        var duplicate = AssessmentGradebookEntry.Create(entry.TenantId, courseId, memberships[0], entry.AssessmentId,
            entry.AssessmentGroupId!.Value, Guid.NewGuid(), Guid.NewGuid(), ScoreValue.Zero,
            ScoreValue.FromUnits(10000), PercentValue.Hundred);
        context.AddRange(entry, duplicate);
        await context.SaveChangesAsync();
        var service = new AssessmentGradebookProjectionService(context, new AcademicOutboxWriter(context, []));

        var read = () => service.GetCourseProjectionAsync(courseId, memberships[0], learnerView: false);

        await read.Should().ThrowAsync<InvalidOperationException>().WithMessage("*contribution*");
    }

    [Fact]
    public async Task Projection_AggregatesPointsThenWeightsGroupsWithoutRenormalizingOrRoundingTwice()
    {
        await using var context = ProjectionTestContext.Create();
        var service = new AssessmentGradebookProjectionService(
            context,
            new AcademicOutboxWriter(context, []));
        var courseId = Guid.NewGuid();
        var enrollmentId = Guid.NewGuid();
        var firstGroupId = Guid.NewGuid();
        var secondGroupId = Guid.NewGuid();

        context.Set<AssessmentGradebookEntry>().AddRange(
            Entry(courseId, enrollmentId, firstGroupId, scoreUnits: 1, maxScoreUnits: 3, weightUnits: 5003),
            Entry(courseId, enrollmentId, secondGroupId, scoreUnits: 1, maxScoreUnits: 2, weightUnits: 3000));
        await context.SaveChangesAsync();

        var projection = await service.GetCourseProjectionAsync(courseId, enrollmentId, learnerView: false);

        projection.LearnerVisible.Should().BeTrue();
        projection.CoursePercentUnits.Should().Be(3168);
        projection.Groups.Should().HaveCount(2);
        var first = projection.Groups.Single(value => value.AssessmentGroupId == firstGroupId);
        first.GroupRatio.Units.Should().Be(3333);
        first.ContributionPercent.Units.Should().Be(1668,
            "the weighted contribution is rounded once from the exact 1/3 ratio");
        var second = projection.Groups.Single(value => value.AssessmentGroupId == secondGroupId);
        second.GroupRatio.Units.Should().Be(5000);
        second.ContributionPercent.Units.Should().Be(1500);
    }

    [Fact]
    public async Task Projection_UsesPointTotalsForDifferentMaximumScoresAndKeepsZeroWeightAsPractice()
    {
        await using var context = ProjectionTestContext.Create();
        var service = new AssessmentGradebookProjectionService(
            context,
            new AcademicOutboxWriter(context, []));
        var courseId = Guid.NewGuid();
        var enrollmentId = Guid.NewGuid();
        var gradedGroupId = Guid.NewGuid();
        var practiceGroupId = Guid.NewGuid();

        context.Set<AssessmentGradebookEntry>().AddRange(
            Entry(courseId, enrollmentId, gradedGroupId, scoreUnits: 100, maxScoreUnits: 100, weightUnits: 4000),
            Entry(courseId, enrollmentId, gradedGroupId, scoreUnits: 0, maxScoreUnits: 300, weightUnits: 4000),
            Entry(courseId, enrollmentId, practiceGroupId, scoreUnits: 100, maxScoreUnits: 100, weightUnits: 0));
        await context.SaveChangesAsync();

        var projection = await service.GetCourseProjectionAsync(courseId, enrollmentId, learnerView: false);

        projection.CoursePercentUnits.Should().Be(1000);
        var graded = projection.Groups.Single(value => value.AssessmentGroupId == gradedGroupId);
        graded.GroupRatio.Units.Should().Be(2500);
        graded.ContributionPercent.Units.Should().Be(1000);
        var practice = projection.Groups.Single(value => value.AssessmentGroupId == practiceGroupId);
        practice.GroupRatio.Units.Should().Be(10000);
        practice.ContributionPercent.Units.Should().Be(0);
    }

    [Fact]
    public async Task ReprojectGroupWeight_UpdatesExistingPlacementOnceAndAuditsBeforeAndAfter()
    {
        await using var context = ProjectionTestContext.Create();
        var service = new AssessmentGradebookProjectionService(
            context,
            new AcademicOutboxWriter(context, []));
        var tenantId = Guid.NewGuid();
        var actorId = Guid.NewGuid();
        var courseId = Guid.NewGuid();
        var enrollmentId = Guid.NewGuid();
        var group = AssessmentGroup.Create(courseId, "Exams", PercentValue.FromUnits(5_000));
        group.TenantId = tenantId;
        var assessment = Assessment.Create(
            courseId,
            "Exam",
            AssessmentType.Quiz,
            ScoreValue.FromUnits(1_000),
            assessmentGroupId: group.Id);
        assessment.TenantId = tenantId;
        var entry = AssessmentGradebookEntry.Create(
            tenantId,
            courseId,
            enrollmentId,
            assessment.Id,
            group.Id,
            Guid.NewGuid(),
            Guid.NewGuid(),
            ScoreValue.FromUnits(750),
            ScoreValue.FromUnits(1_000),
            group.WeightPercent);
        context.AddRange(group, assessment, entry);
        await context.SaveChangesAsync();

        var previousWeight = group.WeightPercent;
        group.Update(null, null, PercentValue.FromUnits(2_500), null);
        await service.ReprojectGroupWeightAsync(group.Id, actorId, previousWeight);
        await context.SaveChangesAsync();

        var persisted = await context.Set<AssessmentGradebookEntry>().SingleAsync();
        persisted.Id.Should().Be(entry.Id);
        persisted.GradeRoundId.Should().Be(entry.GradeRoundId);
        persisted.CapturedWeightPercent.Should().Be(PercentValue.FromUnits(2_500));
        (await context.Set<AssessmentGradebookEntry>().CountAsync()).Should().Be(1);
        var audit = await context.Set<AcademicOutboxMessage>().SingleAsync();
        audit.EventType.Should().Be("gradebook-placement-reprojected");
        audit.PayloadCanonicalJson.Should().Contain(actorId.ToString());
        audit.PayloadCanonicalJson.Should().Contain("5000");
        audit.PayloadCanonicalJson.Should().Contain("2500");
    }

    [Fact]
    public async Task ReprojectAssessmentPlacement_MovesThenRemovesEntryWithoutCreatingANewResult()
    {
        await using var context = ProjectionTestContext.Create();
        var service = new AssessmentGradebookProjectionService(
            context,
            new AcademicOutboxWriter(context, []));
        var tenantId = Guid.NewGuid();
        var actorId = Guid.NewGuid();
        var courseId = Guid.NewGuid();
        var enrollmentId = Guid.NewGuid();
        var originalGroup = AssessmentGroup.Create(courseId, "Original", PercentValue.FromUnits(4_000));
        var nextGroup = AssessmentGroup.Create(courseId, "Next", PercentValue.FromUnits(6_000));
        originalGroup.TenantId = tenantId;
        nextGroup.TenantId = tenantId;
        var assessment = Assessment.Create(
            courseId,
            "Project",
            AssessmentType.Project,
            ScoreValue.FromUnits(2_000),
            assessmentGroupId: originalGroup.Id);
        assessment.TenantId = tenantId;
        var submissionId = Guid.NewGuid();
        var roundId = Guid.NewGuid();
        var entry = AssessmentGradebookEntry.Create(
            tenantId,
            courseId,
            enrollmentId,
            assessment.Id,
            originalGroup.Id,
            submissionId,
            roundId,
            ScoreValue.FromUnits(1_500),
            ScoreValue.FromUnits(2_000),
            originalGroup.WeightPercent);
        context.AddRange(originalGroup, nextGroup, assessment, entry);
        await context.SaveChangesAsync();

        assessment.AssignToGroup(nextGroup.Id);
        await service.ReprojectAssessmentPlacementAsync(
            assessment.Id,
            actorId,
            originalGroup.Id,
            originalGroup.WeightPercent);
        await context.SaveChangesAsync();

        var moved = await context.Set<AssessmentGradebookEntry>().SingleAsync();
        moved.Id.Should().Be(entry.Id);
        moved.AssessmentGroupId.Should().Be(nextGroup.Id);
        moved.CapturedWeightPercent.Should().Be(nextGroup.WeightPercent);
        moved.SubmissionId.Should().Be(submissionId);
        moved.GradeRoundId.Should().Be(roundId);

        assessment.AssignToGroup(null);
        await service.ReprojectAssessmentPlacementAsync(
            assessment.Id,
            actorId,
            nextGroup.Id,
            nextGroup.WeightPercent);
        await context.SaveChangesAsync();

        (await context.Set<AssessmentGradebookEntry>().CountAsync()).Should().Be(0);
        (await context.Set<AcademicOutboxMessage>().CountAsync(value =>
            value.EventType == "gradebook-placement-reprojected")).Should().Be(2);
        (await context.Set<GradeRound>().CountAsync()).Should().Be(0);
        (await context.Set<ReviewEvidence>().CountAsync()).Should().Be(0);
    }

    private static Guid[] AddMemberships(ProjectionTestContext context, Guid courseId, Guid userId)
    {
        var learning = Enrollment.Create(courseId, userId);
        var enrollment = new ProgramEnrollment { Id = Guid.NewGuid(), ProgramId = courseId, UserId = userId };
        var progress = new ProgramUser { Id = Guid.NewGuid(), ProgramId = courseId, UserId = userId };
        context.AddRange(learning, enrollment, progress);
        return [learning.Id, enrollment.Id, progress.Id];
    }

    private static AssessmentGradebookEntry Entry(
        Guid courseId,
        Guid enrollmentId,
        Guid groupId,
        int scoreUnits,
        int maxScoreUnits,
        int weightUnits) =>
        AssessmentGradebookEntry.Create(
            tenantId: Guid.NewGuid(),
            courseId,
            enrollmentId,
            assessmentId: Guid.NewGuid(),
            groupId,
            submissionId: Guid.NewGuid(),
            roundId: Guid.NewGuid(),
            ScoreValue.FromUnits(scoreUnits),
            ScoreValue.FromUnits(maxScoreUnits),
            PercentValue.FromUnits(weightUnits));

    private sealed class ProjectionTestContext(DbContextOptions<ProjectionTestContext> options)
        : DbContext(options), IApplicationDbContext
    {
        public static ProjectionTestContext Create() => new(
            new DbContextOptionsBuilder<ProjectionTestContext>()
                .UseInMemoryDatabase($"AssessmentGradebookProjection_{Guid.NewGuid():N}")
                .Options);

        public Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default) =>
            Database.BeginTransactionAsync(cancellationToken);

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            new AssessmentsModelConfiguration().Configure(modelBuilder);
            new GradingPersistenceModelConfiguration().Configure(modelBuilder);
            AssessmentEnrollmentIdentityTestModel.Configure(modelBuilder);
        }
    }
}
