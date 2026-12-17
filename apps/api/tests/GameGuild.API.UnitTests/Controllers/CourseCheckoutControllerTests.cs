using System.Security.Claims;
using FluentAssertions;
using GameGuild.Commerce.Products;
using GameGuild.CQRS;
using GameGuild.Learning.Courses;
using GameGuild.Learning.Grading.Contracts;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Moq;

namespace GameGuild.API.UnitTests.Controllers;

public sealed class CourseCheckoutControllerTests
{
    [Fact]
    public async Task CompleteCheckout_WhenProductIsFree_GrantsEntitlementAndCourseAccess()
    {
        var userId = Guid.NewGuid();
        var courseId = Guid.NewGuid();
        var productId = Guid.NewGuid();
        var entitlementId = Guid.NewGuid();
        var enrollmentId = Guid.NewGuid();
        // A product without a price row is free, and this endpoint grants it: nobody buys it.
        var product = Product.Create("Free course access", ProductType.Course);
        product.Id = productId;
        var userProduct = UserProduct.Create(userId, productId, ProductAcquisitionType.Free, 0m, "USD");
        userProduct.Id = entitlementId;
        var services = CreateServices(courseId, userId, productId, product, enrollmentId);
        services.Entitlements
            .Setup(service => service.GrantEntitlementAsync(
                userId,
                productId,
                ProductAcquisitionType.Free,
                0m,
                "USD",
                null,
                null,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(EntitlementResult.Succeeded(userProduct));

        var controller = CreateController(userId, services);
        var result = await controller.CompleteCheckout(courseId, new CompleteCourseCheckoutRequest(productId), CancellationToken.None);

        var response = result.Result.Should().BeOfType<OkObjectResult>().Subject.Value
            .Should().BeOfType<CompleteCourseCheckoutResponse>().Subject;
        response.CourseId.Should().Be(courseId);
        response.ProductId.Should().Be(productId);
        response.EntitlementId.Should().Be(entitlementId);
        response.EnrollmentIds.Should().Equal(enrollmentId);
        response.Amount.Should().Be(0m);
        response.Currency.Should().Be("USD");
        response.LearningUrl.Should().Be("/courses/the-course/content");
        response.PaymentProviderReference.Should().BeNull();
        services.Entitlements.Verify(
            service => service.HasAccessAsync(userId, productId, It.IsAny<CancellationToken>()),
            Times.Never);
        services.Programs.Verify(service => service.AddUserToProgramAsync(courseId, userId), Times.Once);
    }

    [Fact]
    public async Task CompleteCheckout_WhenProductIsPricedAndLearnerHoldsIt_EnrolsOnTheExistingEntitlement()
    {
        var userId = Guid.NewGuid();
        var courseId = Guid.NewGuid();
        var productId = Guid.NewGuid();
        var entitlementId = Guid.NewGuid();
        var enrollmentId = Guid.NewGuid();
        var product = Product.Create("Paid course access", ProductType.Course);
        product.Id = productId;
        var (pricing, _) = ProductPricing.CreateWithVersion(productId, "Standard", 49m, "USD", null, null, null, true);
        product.Pricing.Add(pricing);
        // The purchase granted the entitlement before this call, with its order; the
        // grant hands that row back untouched.
        var userProduct = UserProduct.Create(userId, productId, ProductAcquisitionType.Purchase, 49m, "USD");
        userProduct.Id = entitlementId;
        var services = CreateServices(courseId, userId, productId, product, enrollmentId);
        services.Entitlements
            .Setup(service => service.HasAccessAsync(userId, productId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        services.Entitlements
            .Setup(service => service.GrantEntitlementAsync(
                userId,
                productId,
                ProductAcquisitionType.Purchase,
                49m,
                "USD",
                null,
                null,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(EntitlementResult.Succeeded(userProduct, alreadyHadAccess: true));

        var controller = CreateController(userId, services);
        var result = await controller.CompleteCheckout(courseId, new CompleteCourseCheckoutRequest(productId), CancellationToken.None);

        var response = result.Result.Should().BeOfType<OkObjectResult>().Subject.Value
            .Should().BeOfType<CompleteCourseCheckoutResponse>().Subject;
        response.EntitlementId.Should().Be(entitlementId);
        response.EnrollmentIds.Should().Equal(enrollmentId);
        response.AlreadyHadAccess.Should().BeTrue();
        response.Amount.Should().Be(49m);
        response.LearningUrl.Should().Be("/courses/the-course/content");
        services.Programs.Verify(service => service.AddUserToProgramAsync(courseId, userId), Times.Once);
    }

    [Fact]
    public async Task CompleteCheckout_WhenProductIsPricedAndLearnerDoesNotHoldIt_RequiresThePurchase()
    {
        var userId = Guid.NewGuid();
        var courseId = Guid.NewGuid();
        var productId = Guid.NewGuid();
        var enrollmentId = Guid.NewGuid();
        var product = Product.Create("Paid course access", ProductType.Course);
        product.Id = productId;
        var (pricing, _) = ProductPricing.CreateWithVersion(productId, "Standard", 49m, "USD", null, null, null, true);
        product.Pricing.Add(pricing);
        var services = CreateServices(courseId, userId, productId, product, enrollmentId);
        services.Entitlements
            .Setup(service => service.HasAccessAsync(userId, productId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        var controller = CreateController(userId, services);
        // A payment reference sent by the caller proves nothing, whatever it says.
        var result = await controller.CompleteCheckout(
            courseId,
            new CompleteCourseCheckoutRequest(productId, "gameguild-checkout-reference", "test_card"),
            CancellationToken.None);

        var paymentRequired = result.Result.Should().BeOfType<ObjectResult>().Subject;
        paymentRequired.StatusCode.Should().Be(StatusCodes.Status402PaymentRequired);
        paymentRequired.Value.Should().BeOfType<ProblemDetails>().Which.Title.Should().Be("Purchase required");
        services.Entitlements.Verify(
            service => service.GrantEntitlementAsync(
                It.IsAny<Guid>(),
                It.IsAny<Guid>(),
                It.IsAny<ProductAcquisitionType>(),
                It.IsAny<decimal>(),
                It.IsAny<string>(),
                It.IsAny<DateTime?>(),
                It.IsAny<Guid?>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
        services.Enrollments.Verify(
            service => service.AutoEnrollInProductProgramsAsync(It.IsAny<Guid>(), It.IsAny<Guid>()),
            Times.Never);
        services.Programs.Verify(service => service.AddUserToProgramAsync(It.IsAny<Guid>(), It.IsAny<Guid>()), Times.Never);
    }

    [Fact]
    public async Task CompleteCheckout_WhenProductIsNotLinked_DoesNotGrantEntitlement()
    {
        var userId = Guid.NewGuid();
        var courseId = Guid.NewGuid();
        var productId = Guid.NewGuid();
        var programService = new Mock<IProgramCrudService>();
        programService.Setup(service => service.GetProgramByIdAsync(courseId)).ReturnsAsync(new GameGuild.Learning.Courses.Program
        {
            Id = courseId,
            Title = "Paid course",
            Status = ContentStatus.Published,
            Visibility = ContentVisibility.Public,
            EnrollmentStatus = EnrollmentStatus.Open,
        });
        programService.Setup(service => service.GetLinkedProductsAsync(courseId)).ReturnsAsync([]);
        var enrollmentService = new Mock<IProgramEnrollmentService>();
        var entitlementService = new Mock<IEntitlementService>();
        var productRepository = new Mock<IProductRepository>();
        var controller = CreateController(userId, programService.Object, enrollmentService.Object, entitlementService.Object, productRepository.Object);

        var result = await controller.CompleteCheckout(courseId, new CompleteCourseCheckoutRequest(productId), CancellationToken.None);

        var badRequest = result.Result.Should().BeOfType<BadRequestObjectResult>().Subject;
        badRequest.Value.Should().BeOfType<ProblemDetails>().Which.Title.Should().Be("Product is not linked to course");
        entitlementService.Verify(
            service => service.GrantEntitlementAsync(
                It.IsAny<Guid>(),
                It.IsAny<Guid>(),
                It.IsAny<ProductAcquisitionType>(),
                It.IsAny<decimal>(),
                It.IsAny<string>(),
                It.IsAny<DateTime?>(),
                It.IsAny<Guid?>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    private sealed record Services(
        Mock<IProgramCrudService> Programs,
        Mock<IProgramEnrollmentService> Enrollments,
        Mock<IEntitlementService> Entitlements,
        Mock<IProductRepository> Products);

    // A published, public course open for enrolment, the product linked to it, and the
    // enrolment the endpoint creates for the learner.
    private static Services CreateServices(
        Guid courseId,
        Guid userId,
        Guid productId,
        Product product,
        Guid enrollmentId)
    {
        var programs = new Mock<IProgramCrudService>();
        programs.Setup(service => service.GetProgramByIdAsync(courseId)).ReturnsAsync(new GameGuild.Learning.Courses.Program
        {
            Id = courseId,
            Title = "Course",
            Slug = "the-course",
            Status = ContentStatus.Published,
            Visibility = ContentVisibility.Public,
            EnrollmentStatus = EnrollmentStatus.Open,
        });
        programs.Setup(service => service.GetLinkedProductsAsync(courseId)).ReturnsAsync(new[] { productId });
        programs.Setup(service => service.AddUserToProgramAsync(courseId, userId))
            .ReturnsAsync(new UserProgressDto(Guid.NewGuid(), courseId, userId, PercentValue.Zero, null, null, null, []));
        var enrollments = new Mock<IProgramEnrollmentService>();
        enrollments.Setup(service => service.AutoEnrollInProductProgramsAsync(userId, productId))
            .ReturnsAsync(new[] { new ProgramEnrollment { Id = enrollmentId, ProgramId = courseId, UserId = userId } });
        var products = new Mock<IProductRepository>();
        products.Setup(repository => repository.GetByIdAsync(productId, It.IsAny<CancellationToken>(), true, false, true))
            .ReturnsAsync(product);
        return new Services(programs, enrollments, new Mock<IEntitlementService>(), products);
    }

    private static CourseCheckoutController CreateController(Guid userId, Services services) =>
        CreateController(
            userId,
            services.Programs.Object,
            services.Enrollments.Object,
            services.Entitlements.Object,
            services.Products.Object);

    private static CourseCheckoutController CreateController(
        Guid userId,
        IProgramCrudService programService,
        IProgramEnrollmentService enrollmentService,
        IEntitlementService entitlementService,
        IProductRepository productRepository)
    {
        var handler = new CompleteCourseCheckoutCommandHandler(
            programService,
            enrollmentService,
            entitlementService,
            productRepository);
        return new CourseCheckoutController(new DirectSender(handler))
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext
                {
                    User = new ClaimsPrincipal(new ClaimsIdentity(
                        [new Claim(ClaimTypes.NameIdentifier, userId.ToString())],
                        "test")),
                },
            },
        };
    }

    private sealed class DirectSender(CompleteCourseCheckoutCommandHandler handler) : ISender
    {
        public async Task<TResponse> Send<TResponse>(
            IRequest<TResponse> request,
            CancellationToken cancellationToken = default)
        {
            if (request is CompleteCourseCheckoutCommand command)
                return (TResponse)(object)await handler.Handle(command, cancellationToken).ConfigureAwait(false);
            throw new InvalidOperationException($"Unsupported request type: {request.GetType().FullName}");
        }

        public Task Send<TRequest>(TRequest request, CancellationToken cancellationToken = default)
            where TRequest : IRequest =>
            throw new InvalidOperationException($"Unsupported request type: {request.GetType().FullName}");

        public async Task<object?> Send(object request, CancellationToken cancellationToken = default)
        {
            if (request is CompleteCourseCheckoutCommand command)
                return await handler.Handle(command, cancellationToken).ConfigureAwait(false);
            throw new InvalidOperationException($"Unsupported request type: {request.GetType().FullName}");
        }
    }
}
