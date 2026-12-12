using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using GameGuild.CQRS;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;
using Moq;
using Xunit;

namespace GameGuild.Resources.UnitTests.Controllers;

public sealed class TenantResourceSettingsControllerTests
{
    private readonly Mock<IResourceSettingsRepository> _settingsRepository = new();
    private readonly Mock<ISender> _sender = new();
    private readonly Mock<IActorContextAccessor> _actorContextAccessor = new();
    private readonly Mock<ITenantMembershipChecker> _tenantMembershipChecker = new();

    [Fact]
    public async Task GetEffectiveValue_ForUserOutsideTenant_ReturnsForbiddenWithoutReadingOverride()
    {
        var tenantId = Guid.NewGuid();
        var actorId = Guid.NewGuid();
        var targetUserId = Guid.NewGuid();
        var controller = CreateController(actorId, tenantId);
        _tenantMembershipChecker
            .Setup(checker => checker.IsUserMemberOfTenantAsync(targetUserId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        var result = await controller.GetEffectiveValue(tenantId, "storage.limit", targetUserId, CancellationToken.None);

        result.Should().BeOfType<ForbidResult>();
        _settingsRepository.Verify(repository => repository.GetEffectiveValueAsync(
            It.IsAny<Guid>(),
            It.IsAny<string>(),
            It.IsAny<Guid?>(),
            It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task GetEffectiveValue_ForUserInTenant_ReturnsEffectiveOverride()
    {
        var tenantId = Guid.NewGuid();
        var actorId = Guid.NewGuid();
        var targetUserId = Guid.NewGuid();
        var controller = CreateController(actorId, tenantId);
        _tenantMembershipChecker
            .Setup(checker => checker.IsUserMemberOfTenantAsync(targetUserId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        _settingsRepository
            .Setup(repository => repository.GetEffectiveValueAsync(tenantId, "storage.limit", targetUserId, It.IsAny<CancellationToken>()))
            .ReturnsAsync("25");

        var result = await controller.GetEffectiveValue(tenantId, "storage.limit", targetUserId, CancellationToken.None);

        var response = result.Should().BeOfType<OkObjectResult>().Subject.Value
            .Should().BeOfType<EffectiveSettingResponse>().Subject;
        response.Should().Be(new EffectiveSettingResponse("storage.limit", "25", true));
    }

    private TenantResourceSettingsController CreateController(Guid actorId, Guid tenantId)
    {
        _actorContextAccessor.Setup(accessor => accessor.ActorContext).Returns(new ActorContext
        {
            ActorKind = ActorKind.User,
            SubjectId = actorId.ToString(),
            TenantId = tenantId,
            Roles = new HashSet<string> { "TenantAdmin" },
            Permissions = new HashSet<string>(),
            TypedAttributes = ActorAttributes.Empty,
            IsAuthenticated = true
        });

        return new TenantResourceSettingsController(
            _settingsRepository.Object,
            _sender.Object,
            _actorContextAccessor.Object,
            _tenantMembershipChecker.Object);
    }
}
