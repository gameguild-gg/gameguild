using FluentAssertions;
using GameGuild.Learning.Assessments;
using GameGuild.Learning.Certificates;
using GameGuild.Learning.Cohorts;
using GameGuild.Learning.Courses;
using GameGuild.Learning.Experience.Social;
using GameGuild.Learning.Assessments.Grading.Runtime;
using GameGuild.Learning.Assessments.Grading.Persistence;
using GameGuild.Learning.Grading.Contracts;
using GameGuild.Learning.Workspaces;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using System.Text.Json;
using Xunit;
using LearningEnrollment = GameGuild.Learning.Enrollments.Enrollment;
using Program = GameGuild.Learning.Courses.Program;

namespace GameGuild.Learning.Workspaces.UnitTests;

public sealed class LearnerWorkspaceQueryTests
{
    [Theory]
    [InlineData("other-tenant")]
    [InlineData("missing-tenant")]
    [InlineData("non-member")]
    [InlineData("inactive-enrollment")]
    public async Task Learner_projections_require_contextual_learn_access_before_reading_academic_context(string deniedContext)
    {
        await using var context = CreateContext();
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var course = CreateCourse("scope-secret", "Scope secret course");
        course.TenantId = tenantId;
        var lesson = CreateContent(course.Id, "Scope secret lesson", ProgramContentType.Lesson, 0);
        lesson.Body = "Scope secret lesson body";
        context.AddRange(course, lesson, CreateEnrollment(userId, course.Id, PercentValue.Zero));
        await context.SaveChangesAsync();
        var gradebookReads = 0;
        var gradebook = new TestGradebookProjectionService((id, enrollmentId, _) =>
        {
            gradebookReads++;
            return new GradebookCourseProjectionV1(id, enrollmentId, true, false, null, []);
        });
        using var services = AccessServices(userId,
            deniedContext == "missing-tenant" ? null : deniedContext == "other-tenant" ? Guid.NewGuid() : tenantId,
            isMember: deniedContext != "non-member", isEnrolled: deniedContext != "inactive-enrollment");

        var dashboard = await ActivatorUtilities.CreateInstance<GetLearnerDashboardQueryHandler>(services, context, gradebook)
            .Handle(new GetLearnerDashboardQuery(userId), CancellationToken.None);
        var workspace = await ActivatorUtilities.CreateInstance<GetLearnerCourseWorkspaceQueryHandler>(services, context, gradebook)
            .Handle(new GetLearnerCourseWorkspaceQuery(userId, course.Id), CancellationToken.None);
        var search = await ActivatorUtilities.CreateInstance<SearchLearnerWorkspaceQueryHandler>(services, context)
            .Handle(new SearchLearnerWorkspaceQuery(userId, "scope"), CancellationToken.None);

        dashboard.Should().Be(new LearnerDashboardDto([], [], [], [], [], []));
        workspace.Should().BeNull();
        search.Should().BeEmpty();
        gradebookReads.Should().Be(0, "denied course projections must stop before reading the gradebook");
        JsonSerializer.Serialize(new { dashboard, workspace, search }).Should().NotContain("Scope secret");
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Learner_projections_keep_allowed_courses_and_filter_denied_courses_before_search_limits(bool globalCourse)
    {
        await using var context = CreateContext();
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var allowed = CreateCourse("scope-allowed", "Z Scope allowed");
        var denied = CreateCourse("scope-denied", "A Scope denied");
        allowed.TenantId = globalCourse ? null : tenantId;
        denied.TenantId = Guid.NewGuid();
        context.AddRange(allowed, denied,
            CreateEnrollment(userId, allowed.Id, PercentValue.Zero),
            CreateEnrollment(userId, denied.Id, PercentValue.Zero),
            CreateContent(allowed.Id, "Scope allowed lesson", ProgramContentType.Lesson, 0),
            CreateContent(denied.Id, "Scope denied lesson", ProgramContentType.Lesson, 0));
        await context.SaveChangesAsync();
        var gradebookReads = new List<Guid>();
        var gradebook = new TestGradebookProjectionService((id, enrollmentId, _) =>
        {
            gradebookReads.Add(id);
            return new GradebookCourseProjectionV1(id, enrollmentId, true, false, null, []);
        });
        using var services = AccessServices(userId, tenantId);

        var dashboard = await ActivatorUtilities.CreateInstance<GetLearnerDashboardQueryHandler>(services, context, gradebook)
            .Handle(new GetLearnerDashboardQuery(userId), CancellationToken.None);
        var workspace = await ActivatorUtilities.CreateInstance<GetLearnerCourseWorkspaceQueryHandler>(services, context, gradebook)
            .Handle(new GetLearnerCourseWorkspaceQuery(userId, allowed.Id), CancellationToken.None);
        var search = await ActivatorUtilities.CreateInstance<SearchLearnerWorkspaceQueryHandler>(services, context)
            .Handle(new SearchLearnerWorkspaceQuery(userId, "scope", 1), CancellationToken.None);

        dashboard.Courses.Should().ContainSingle(item => item.CourseId == allowed.Id);
        workspace.Should().NotBeNull();
        workspace!.Course.CourseId.Should().Be(allowed.Id);
        search.Should().ContainSingle(item => item.CourseId == allowed.Id);
        gradebookReads.Should().HaveCount(2).And.OnlyContain(id => id == allowed.Id);
        JsonSerializer.Serialize(new { dashboard, workspace, search }).Should().NotContain("Scope denied");
    }

    [Fact]
    public async Task Dashboard_returns_only_the_actor_courses_with_batched_learning_context()
    {
        await using var context = CreateContext();
        var userId = Guid.NewGuid();
        var otherUserId = Guid.NewGuid();
        var course = CreateCourse("game-ai", "Game AI");
        var hiddenCourse = CreateCourse("hidden", "Hidden");
        var enrollment = CreateEnrollment(userId, course.Id, PercentValue.FromPercentage("50"));
        var otherEnrollment = CreateEnrollment(otherUserId, hiddenCourse.Id, PercentValue.FromPercentage("80"));
        var module = CreateContent(course.Id, "Foundations", ProgramContentType.Module, 0);
        var lesson = CreateContent(course.Id, "Pathfinding", ProgramContentType.Lesson, 1, module.Id, 45);
        var progress = new ContentProgress
        {
            UserId = userId,
            ContentId = lesson.Id,
            ProgramEnrollmentId = enrollment.Id,
            CompletionStatus = ContentCompletionStatus.InProgress,
            ProgressPercentage = PercentValue.FromPercentage("40"),
            TimeSpentSeconds = 900,
        };
        var cohort = Cohort.Create(
            course.Id,
            "Evening",
            DateTime.UtcNow.AddDays(-2),
            DateTime.UtcNow.AddMonths(2),
            30);
        var learningEnrollment = LearningEnrollment.Create(course.Id, userId, cohort.Id);
        var meeting = CohortScheduleItem.Create(
            cohort.Id,
            lesson.Id,
            null,
            CohortScheduleItemType.LiveSession,
            "Pathfinding workshop",
            startsAt: DateTime.UtcNow.AddDays(1),
            endsAt: DateTime.UtcNow.AddDays(1).AddHours(2),
            status: CohortScheduleItemStatus.Published);
        var group = AssessmentGroup.Create(course.Id, "Quizzes", PercentValue.FromPercentage("20"));
        var assessment = Assessment.Create(
            course.Id,
            "Pathfinding quiz",
            AssessmentType.Quiz,
            ScoreValue.FromPoints("10"),
            assessmentGroupId: group.Id,
            contentId: lesson.Id);
        assessment.SetDeliverySchedule(
            DateTime.UtcNow.AddDays(-1),
            DateTime.UtcNow.AddDays(3),
            DateTime.UtcNow.AddDays(2),
            false,
            null);
        var submission = AssessmentSubmission.Start(assessment.Id, enrollment.Id, userId, 1);
        submission.Submit();
        submission.Grade(
            ScoreValue.FromPoints("8"),
            ScoreValue.FromPoints("7"),
            ScoreValue.FromPoints("10"),
            feedback: "Strong pathfinding result.");
        var gradingCompletion = AssessmentContentCompletionProjection.Create(
            null,
            assessment.Id,
            lesson.Id,
            learningEnrollment.Id,
            submission.Id,
            null,
            "finalize");
        var discussion = CourseDiscussion.Create(course.Id, userId, "Welcome", "Start here");
        discussion.Pin();
        var certificate = Certificate.Issue(
            Guid.NewGuid(),
            enrollment.Id,
            userId,
            course.Id,
            "Ada Learner",
            course.Title);

        context.AddRange(
            course,
            hiddenCourse,
            enrollment,
            otherEnrollment,
            module,
            lesson,
            progress,
            cohort,
            learningEnrollment,
            meeting,
            group,
            assessment,
            submission,
            gradingCompletion,
            discussion,
            certificate);
        await context.SaveChangesAsync();

        var gradebook = new TestGradebookProjectionService((courseId, enrollmentId, _) =>
            new GradebookCourseProjectionV1(
                courseId,
                enrollmentId,
                true,
                false,
                PercentValue.FromPercentage("16").Units,
                [new GradebookGroupProjectionV1(
                    group.Id,
                    group.WeightPercent,
                    PercentValue.FromPercentage("80"),
                    PercentValue.FromPercentage("16"),
                    [new GradebookAssessmentProjectionV1(
                        assessment.Id,
                        submission.Id,
                        Guid.NewGuid(),
                        ScoreValue.FromPoints("8"),
                        ScoreValue.FromPoints("10"),
                        true)])]));
        var result = await new GetLearnerDashboardQueryHandler(context, gradebook, new TestCourseAccessEvaluator())
            .Handle(new GetLearnerDashboardQuery(userId), CancellationToken.None);

        result.Courses.Should().ContainSingle();
        result.Courses[0].CourseId.Should().Be(course.Id);
        result.Courses[0].CompletedItems.Should().Be(1);
        result.Courses[0].CurrentContentId.Should().BeNull();
        result.Courses[0].RemainingMinutes.Should().Be(0);
        result.Upcoming.Should().ContainSingle(entry => entry.ScheduleItemId == meeting.Id);
        result.Deadlines.Should().ContainSingle(item => item.AssessmentId == assessment.Id);
        result.Grades.Should().ContainSingle(item => item.Percentage == PercentValue.FromPercentage("16"));
        var grade = result.Grades.Single();
        grade.Groups.Should().ContainSingle(item =>
            item.GroupId == group.Id && item.Name == "Quizzes" && item.WeightPercent == PercentValue.FromPercentage("20"));
        grade.Items.Should().ContainSingle(item =>
            item.AssessmentId == assessment.Id &&
            item.Title == "Pathfinding quiz" &&
            item.Score == null &&
            item.SubmissionStatus == nameof(SubmissionStatus.Graded) &&
            item.Feedback == null);
        result.Certificates.Should().ContainSingle(item => item.CertificateId == certificate.Id);
        result.Announcements.Should().ContainSingle(item => item.DiscussionId == discussion.Id);
    }

    [Fact]
    public async Task Workspace_returns_null_when_the_actor_is_not_enrolled()
    {
        await using var context = CreateContext();
        var course = CreateCourse("secure-course", "Secure course");
        context.Add(course);
        await context.SaveChangesAsync();

        var result = await new GetLearnerCourseWorkspaceQueryHandler(context, new TestGradebookProjectionService(), new TestCourseAccessEvaluator())
            .Handle(new GetLearnerCourseWorkspaceQuery(Guid.NewGuid(), course.Id), CancellationToken.None);

        result.Should().BeNull();
    }

    [Fact]
    public async Task Workspace_returns_the_complete_authorized_course_context()
    {
        await using var context = CreateContext();
        var userId = Guid.NewGuid();
        var course = CreateCourse("workspace", "Workspace");
        var enrollment = CreateEnrollment(userId, course.Id, PercentValue.FromPercentage("25"));
        var lesson = CreateContent(course.Id, "First lesson", ProgramContentType.Lesson, 0, estimatedMinutes: 30);
        var quiz = CreateContent(course.Id, "Final quiz", ProgramContentType.Questionnaire, 1, estimatedMinutes: 15);
        var progress = new ContentProgress
        {
            UserId = userId,
            ContentId = lesson.Id,
            ProgramEnrollmentId = enrollment.Id,
            CompletionStatus = ContentCompletionStatus.Completed,
            ProgressPercentage = PercentValue.FromPercentage("100"),
            CompletedAt = DateTime.UtcNow,
        };
        var group = AssessmentGroup.Create(course.Id, "Assignments", PercentValue.FromPercentage("100"));
        var assessment = Assessment.Create(
            course.Id,
            "Practice",
            AssessmentType.Quiz,
            ScoreValue.FromPoints("20"),
            assessmentGroupId: group.Id,
            contentId: quiz.Id);
        var learningEnrollment = LearningEnrollment.Create(course.Id, userId);
        var submission = AssessmentSubmission.Start(assessment.Id, learningEnrollment.Id, userId, 1);
        submission.Submit();
        submission.Grade(
            ScoreValue.FromPoints("20"),
            ScoreValue.FromPoints("10"),
            ScoreValue.FromPoints("20"));
        var gradingCompletion = AssessmentContentCompletionProjection.Create(
            null,
            assessment.Id,
            quiz.Id,
            learningEnrollment.Id,
            submission.Id,
            null,
            "finalize");
        var discussion = CourseDiscussion.Create(course.Id, userId, "Question", "How does this work?", lesson.Id);
        var certificate = Certificate.Issue(
            Guid.NewGuid(),
            enrollment.Id,
            userId,
            course.Id,
            "Grace Learner",
            course.Title);

        context.AddRange(
            course,
            enrollment,
            lesson,
            quiz,
            progress,
            group,
            assessment,
            learningEnrollment,
            submission,
            gradingCompletion,
            discussion,
            certificate);
        await context.SaveChangesAsync();

        var result = await new GetLearnerCourseWorkspaceQueryHandler(context, new TestGradebookProjectionService(), new TestCourseAccessEvaluator())
            .Handle(new GetLearnerCourseWorkspaceQuery(userId, course.Id), CancellationToken.None);

        result.Should().NotBeNull();
        result!.Course.CourseId.Should().Be(course.Id);
        result.Content.Should().HaveCount(2);
        result.Progress.Should().ContainSingle(item => item.ContentId == lesson.Id);
        result.Progress.Should().ContainSingle(item =>
            item.ContentId == quiz.Id &&
            item.Status == nameof(ContentCompletionStatus.Completed) &&
            item.ProgressPercentage == PercentValue.Hundred);
        result.Course.CompletedItems.Should().Be(2);
        result.Course.RemainingMinutes.Should().Be(0);
        result.AssessmentGroups.Should().ContainSingle(item => item.GroupId == group.Id);
        result.Assessments.Should().ContainSingle(item => item.AssessmentId == assessment.Id);
        result.Discussions.Should().ContainSingle(item => item.DiscussionId == discussion.Id);
        result.Certificates.Should().ContainSingle(item => item.CertificateId == certificate.Id);
    }

    [Fact]
    public async Task Search_only_returns_results_from_enrolled_courses_and_enforces_the_limit()
    {
        await using var context = CreateContext();
        var userId = Guid.NewGuid();
        var enrolled = CreateCourse("game-ai", "Advanced Game AI");
        var privateCourse = CreateCourse("private-ai", "Private Game AI");
        var enrollment = CreateEnrollment(userId, enrolled.Id, PercentValue.Zero);
        var lesson = CreateContent(enrolled.Id, "AI Pathfinding", ProgramContentType.Lesson, 0);
        var privateLesson = CreateContent(privateCourse.Id, "AI Secrets", ProgramContentType.Lesson, 0);
        context.AddRange(enrolled, privateCourse, enrollment, lesson, privateLesson);
        await context.SaveChangesAsync();

        var handler = new SearchLearnerWorkspaceQueryHandler(context, new TestCourseAccessEvaluator());
        var result = await handler.Handle(
            new SearchLearnerWorkspaceQuery(userId, "ai", 1),
            CancellationToken.None);

        result.Should().ContainSingle();
        result[0].CourseId.Should().Be(enrolled.Id);
        result[0].Route.Should().Be("/learn/courses/game-ai");
        result.Should().NotContain(item => item.CourseId == privateCourse.Id);
    }

    [Fact]
    public async Task Search_returns_empty_for_queries_shorter_than_two_characters()
    {
        await using var context = CreateContext();

        var result = await new SearchLearnerWorkspaceQueryHandler(context, new TestCourseAccessEvaluator())
            .Handle(new SearchLearnerWorkspaceQuery(Guid.NewGuid(), "a"), CancellationToken.None);

        result.Should().BeEmpty();
    }

    private static ServiceProvider AccessServices(Guid userId, Guid? tenantId, bool isMember = true, bool isEnrolled = true)
    {
        var actors = new Mock<IActorContextAccessor>();
        actors.SetupGet(value => value.ActorContext).Returns(new ActorContext
        {
            ActorKind = ActorKind.User, SubjectId = userId.ToString(), TenantId = tenantId,
            IsAuthenticated = true, Roles = new HashSet<string> { "Member" }, Permissions = new HashSet<string>(),
            TypedAttributes = ActorAttributes.Empty,
        });
        var permissions = new Mock<IPermissionQueryService>();
        permissions.Setup(value => value.IsUserInTenantAsync(userId, It.IsAny<Guid>(), It.IsAny<CancellationToken>())).ReturnsAsync(isMember);
        var enrollments = new Mock<ICourseEnrollmentAccessReader>();
        enrollments.Setup(value => value.HasActiveEnrollmentAsync(It.IsAny<Guid>(), userId, It.IsAny<CancellationToken>())).ReturnsAsync(isEnrolled);
        return new ServiceCollection().AddSingleton<ICourseAccessEvaluator>(new CourseAccessEvaluator(
            new Mock<IProgramReadService>(MockBehavior.Strict).Object, enrollments.Object, actors.Object, permissions.Object))
            .BuildServiceProvider();
    }

    private static Program CreateCourse(string slug, string title)
    {
        return new Program
        {
            Id = Guid.NewGuid(),
            Slug = slug,
            Title = title,
            Description = $"{title} description",
            Status = ContentStatus.Published,
            EnrollmentStatus = GameGuild.Learning.Courses.EnrollmentStatus.Open,
            EstimatedHours = 12,
        };
    }

    private static ProgramEnrollment CreateEnrollment(Guid userId, Guid courseId, PercentValue progress)
    {
        return new ProgramEnrollment
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            ProgramId = courseId,
            EnrollmentStatus = GameGuild.Learning.Courses.EnrollmentStatus.Active,
            CompletionStatus = CompletionStatus.InProgress,
            ProgressPercentage = progress,
        };
    }

    private static ProgramContent CreateContent(
        Guid courseId,
        string title,
        ProgramContentType type,
        int order,
        Guid? parentId = null,
        int? estimatedMinutes = null)
    {
        return new ProgramContent
        {
            Id = Guid.NewGuid(),
            ProgramId = courseId,
            ParentId = parentId,
            Title = title,
            Type = type,
            SortOrder = order,
            EstimatedMinutes = estimatedMinutes,
            IsRequired = true,
        };
    }

    private static TestApplicationDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<TestApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new TestApplicationDbContext(options);
    }

    private sealed class TestApplicationDbContext(DbContextOptions<TestApplicationDbContext> options)
        : DbContext(options), IApplicationDbContext
    {
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Program>().Ignore(item => item.ProgramContents);
            modelBuilder.Entity<Program>().Ignore(item => item.ProgramUsers);
            modelBuilder.Entity<Program>().Ignore(item => item.ProgramRatings);
            modelBuilder.Entity<Program>().Ignore(item => item.ProgramWishlists);
            modelBuilder.Entity<ProgramEnrollment>().Ignore(item => item.Program);
            modelBuilder.Entity<ProgramEnrollment>().Ignore(item => item.User);
            modelBuilder.Entity<ProgramContent>().Ignore(item => item.Program);
            modelBuilder.Entity<ProgramContent>().Ignore(item => item.Parent);
            modelBuilder.Entity<ProgramContent>().Ignore(item => item.Children);
            modelBuilder.Entity<ProgramContent>().Ignore(item => item.ContentInteractions);
            modelBuilder.Entity<ContentProgress>().Ignore(item => item.User);
            modelBuilder.Entity<ContentProgress>().Ignore(item => item.Content);
            modelBuilder.Entity<ContentProgress>().Ignore(item => item.ProgramEnrollment);
            modelBuilder.Entity<Assessment>().Ignore(item => item.AssessmentGroup);
            modelBuilder.Entity<Assessment>().Ignore(item => item.InteractiveVideoCues);
            modelBuilder.Entity<LearningEnrollment>();
            modelBuilder.Entity<Cohort>();
            modelBuilder.Entity<CohortScheduleItem>();
            modelBuilder.Entity<AssessmentGroup>();
            modelBuilder.Entity<AssessmentSubmission>();
            modelBuilder.Entity<AssessmentSubmissionParticipant>();
            modelBuilder.Entity<AssessmentContentCompletionProjection>();
            modelBuilder.Entity<Certificate>();
            modelBuilder.Entity<CourseDiscussion>();
        }

        public Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
        {
            return Database.BeginTransactionAsync(cancellationToken);
        }
    }
}
