using FluentAssertions;
using Xunit;

namespace GameGuild.Commerce.Subscriptions.UnitTests.Validators;

/// <summary>
/// Tests for GetSubscriptionByIdQueryValidator
/// </summary>
public class GetSubscriptionByIdQueryValidatorTests
{
    private readonly GetSubscriptionByIdQueryValidator _validator;

    public GetSubscriptionByIdQueryValidatorTests()
    {
        _validator = new GetSubscriptionByIdQueryValidator();
    }

    [Fact]
    public void Validate_ShouldPass_WithValidQuery()
    {
        // Arrange
        var query = new GetSubscriptionByIdQuery(SubscriptionId: Guid.NewGuid());

        // Act
        var result = _validator.Validate(query);

        // Assert
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Fact]
    public void Validate_ShouldFail_WhenSubscriptionIdIsEmpty()
    {
        // Arrange
        var query = new GetSubscriptionByIdQuery(SubscriptionId: Guid.Empty);

        // Act
        var result = _validator.Validate(query);

        // Assert
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain(e =>
            e.PropertyName == nameof(GetSubscriptionByIdQuery.SubscriptionId) &&
            e.ErrorMessage.Contains("required"));
    }

    [Fact]
    public void Validate_ShouldPass_WithMultipleValidGuids()
    {
        // Arrange & Act & Assert
        for (int i = 0; i < 5; i++)
        {
            var query = new GetSubscriptionByIdQuery(SubscriptionId: Guid.NewGuid());
            var result = _validator.Validate(query);
            result.IsValid.Should().BeTrue();
        }
    }
}
