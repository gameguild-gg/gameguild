using System.Security.Claims;
using System.Text.Json;
using FluentAssertions;
using GameGuild.CQRS;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace GameGuild.Learning.Courses.UnitTests;

public sealed class ProgramContentPolicyResourceTests
{
    [Theory]
    [InlineData("learner", true)]
    [InlineData("global-course", true)]
    [InlineData("other-tenant", false)]
    [InlineData("missing-tenant", false)]
    [InlineData("non-member", false)]
    [InlineData("inactive", false)]
    [InlineData("missing-course", false)]
    public async Task Learner_definition_requires_the_stored_course_context(string persona, bool allowed)
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var course = new Program { Id = Guid.NewGuid(), TenantId = persona == "global-course" ? null : tenantId };
        var actor = new ActorContext
        {
            ActorKind = ActorKind.User,
            SubjectId = userId.ToString(),
            TenantId = persona == "missing-tenant" ? null : persona == "other-tenant" ? Guid.NewGuid() : tenantId,
            IsAuthenticated = true,
            Roles = new HashSet<string> { "Member" },
            Permissions = new HashSet<string>(),
            TypedAttributes = ActorAttributes.Empty,
        };
        var memberships = new Mock<ICourseEnrollmentAccessReader>();
        memberships.Setup(reader => reader.HasActiveEnrollmentAsync(course.Id, userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(persona != "inactive");
        var permissions = new Mock<IPermissionQueryService>();
        permissions.Setup(reader => reader.IsUserInTenantAsync(userId, It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(persona != "non-member");
        var evaluator = new CourseAccessEvaluator(Mock.Of<IProgramReadService>(), memberships.Object,
            Mock.Of<IActorContextAccessor>(accessor => accessor.ActorContext == actor), permissions.Object);
        var ruleset = new PolicyRuleset
        {
            Name = Policies.CourseContentLearner,
            RequireAuthentication = true,
            Rules = [new RuleDefinition
            {
                Type = RuleTypes.CourseContentAccess,
                Params = new Dictionary<string, JsonElement> { ["access"] = JsonSerializer.SerializeToElement("Learner") },
            }],
        };
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddAuthorization(options => options.AddPolicy(Policies.CourseContentLearner,
            policy => policy.AddRequirements(new RulesetRequirement(Policies.CourseContentLearner, ruleset))));
        services.AddSingleton<IRuleEvaluatorRegistry>(new RuleEvaluatorRegistry([]));
        services.AddScoped<IScopedRuleEvaluatorFactory, ScopedRuleEvaluatorFactory>();
        services.AddScoped(_ => new CourseContentAccessRuleEvaluator(evaluator));
        services.AddSingleton(new ScopedRuleEvaluatorRegistration(RuleTypes.CourseContentAccess, typeof(CourseContentAccessRuleEvaluator)));
        services.AddScoped(_ => Mock.Of<IRulesetProvider>());
        services.AddScoped<IAuthorizationHandler, RulesetAuthorizationHandler>();
        await using var provider = services.BuildServiceProvider();
        await using var scope = provider.CreateAsyncScope();
        var programs = new Mock<IProgramCrudService>();
        programs.Setup(reader => reader.GetProgramByIdAsync(course.Id)).ReturnsAsync(persona == "missing-course" ? null : course);
        var coding = new Mock<ICodingAssignmentContentService>();
        var contentId = Guid.NewGuid();
        var assignment = Assignment();
        coding.Setup(reader => reader.GetPublicAsync(course.Id, contentId, userId, It.IsAny<CancellationToken>())).ReturnsAsync(assignment);
        var controller = Controller(programs, coding, scope.ServiceProvider.GetRequiredService<IAuthorizationService>(), userId);

        var result = await controller.GetCodingAssignmentPublic(course.Id, contentId);

        if (allowed)
        {
            result.Result.Should().BeOfType<OkObjectResult>().Which.Value.Should().BeSameAs(assignment);
        }
        else
        {
            result.Result.Should().BeOfType<ForbidResult>();
            coding.VerifyNoOtherCalls();
        }
        if (persona is "other-tenant" or "missing-tenant" or "missing-course")
        {
            memberships.VerifyNoOtherCalls();
            permissions.VerifyNoOtherCalls();
        }
    }

    [Theory]
    [InlineData("learner-definition", Policies.CourseContentLearner)]
    [InlineData("submit", Policies.CourseContentLearner)]
    [InlineData("update-coding", Policies.CourseContentManage)]
    public async Task Content_policy_receives_the_stored_resource_before_reads_or_writes(string operation, string policy)
    {
        var course = new Program { Id = Guid.NewGuid(), TenantId = Guid.NewGuid(), CreatorId = Guid.NewGuid() };
        var programs = new Mock<IProgramCrudService>();
        programs.Setup(reader => reader.GetProgramByIdAsync(course.Id)).ReturnsAsync(course);
        var coding = new Mock<ICodingAssignmentContentService>();
        var authorization = new Mock<IAuthorizationService>();
        authorization.Setup(service => service.AuthorizeAsync(It.IsAny<ClaimsPrincipal>(), It.IsAny<object>(), policy))
            .ReturnsAsync(AuthorizationResult.Failed());
        var controller = Controller(programs, coding, authorization.Object, Guid.NewGuid());

        await Invoke(controller, course.Id, operation);

        authorization.Verify(service => service.AuthorizeAsync(It.IsAny<ClaimsPrincipal>(),
            It.Is<object>(resource => ReferenceEquals(resource, course)), policy), Times.Once);
        programs.Verify(reader => reader.GetProgramByIdAsync(course.Id), Times.Once);
        coding.VerifyNoOtherCalls();
    }

    [Theory]
    [InlineData("learner-definition")]
    [InlineData("submit")]
    [InlineData("update-coding")]
    public async Task Missing_course_is_not_authorized_as_an_id_only_resource(string operation)
    {
        var programs = new Mock<IProgramCrudService>();
        var coding = new Mock<ICodingAssignmentContentService>();
        var authorization = new Mock<IAuthorizationService>(MockBehavior.Strict);
        var controller = Controller(programs, coding, authorization.Object, Guid.NewGuid());

        await Invoke(controller, Guid.NewGuid(), operation);

        authorization.VerifyNoOtherCalls();
        coding.VerifyNoOtherCalls();
    }

    [Fact]
    public async Task Course_read_failure_propagates_without_authorizing_or_projecting_content()
    {
        var programs = new Mock<IProgramCrudService>();
        programs.Setup(reader => reader.GetProgramByIdAsync(It.IsAny<Guid>())).ThrowsAsync(new InvalidOperationException("Unavailable course source."));
        var coding = new Mock<ICodingAssignmentContentService>();
        var authorization = new Mock<IAuthorizationService>(MockBehavior.Strict);
        var controller = Controller(programs, coding, authorization.Object, Guid.NewGuid());

        await Assert.ThrowsAsync<InvalidOperationException>(() => controller.GetCodingAssignmentPublic(Guid.NewGuid(), Guid.NewGuid()));

        authorization.VerifyNoOtherCalls();
        coding.VerifyNoOtherCalls();
    }

    private static async Task Invoke(ProgramContentController controller, Guid courseId, string operation)
    {
        if (operation == "learner-definition")
            (await controller.GetCodingAssignmentPublic(courseId, Guid.NewGuid())).Result.Should().BeOfType<ForbidResult>();
        else if (operation == "submit")
            (await controller.SubmitContent(courseId, Guid.NewGuid(), new SubmitUserContentDto { SubmissionData = "test response" })).Result.Should().BeOfType<ForbidResult>();
        else
            (await controller.PutCodingAssignment(courseId, Guid.NewGuid(), Assignment())).Result.Should().BeOfType<ForbidResult>();
    }

    private static CodingAssignmentContent Assignment() => new()
    {
        ExerciseType = "standard-io",
        Environment = new CodingEnvironment { Language = "cpp", Tools = "clang" },
        Data = new WorkspaceData(),
        Tests = new TestSuite(),
        Grading = new GradingConfig { MaxScore = 100 },
    };

    private static ProgramContentController Controller(Mock<IProgramCrudService> programs,
        Mock<ICodingAssignmentContentService> coding, IAuthorizationService authorization, Guid userId)
        => new(Mock.Of<IProgramContentService>(), programs.Object, coding.Object, authorization, [], [],
            Mock.Of<ILogger<ProgramContentController>>(), Mock.Of<ISender>())
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity(
                    [new Claim(ClaimTypes.NameIdentifier, userId.ToString())], "Test")) },
            },
        };
}
