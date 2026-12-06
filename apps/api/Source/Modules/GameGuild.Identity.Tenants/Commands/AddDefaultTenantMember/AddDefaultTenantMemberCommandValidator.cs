using FluentValidation;

namespace GameGuild.Identity.Tenants;

/// <summary>
///     Validator for AddDefaultTenantMemberCommand
/// </summary>
public sealed class AddDefaultTenantMemberCommandValidator : AbstractValidator<AddDefaultTenantMemberCommand>
{
    public AddDefaultTenantMemberCommandValidator()
    {
        RuleFor(x => x.TenantId).NotEmpty().WithMessage("Tenant ID is required");

        RuleFor(x => x.UserId).NotEmpty().WithMessage("User ID is required");

        RuleFor(x => x.Role).NotEmpty().WithMessage("Role is required").MaximumLength(50).WithMessage("Role must not exceed 50 characters");
    }
}
