using System.Globalization;
using System.Net;
using System.Text.Json;
using GameGuild.Email;
using GameGuild.Notifications.Services.Email;
using Microsoft.Extensions.Configuration;

namespace GameGuild.Notifications.Services.Email.Renderers;

/// <summary>
/// Renders the welcome (onboarding) email. SUPPRESSIBLE: account onboarding is not security-critical,
/// so it carries the unsubscribe footer and is gated by user preferences. Metadata JSON:
/// <c>{ "userName": string, "displayName": string }</c>.
/// </summary>
public sealed class WelcomeEmailRenderer(
    IEmailFooterService footerService,
    IConfiguration configuration) : EmailRendererBase, IEmailRenderer
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public NotificationType Type => NotificationType.Onboarding;

    public Task<EmailMessage?> RenderAsync(Notification notification, CancellationToken cancellationToken = default)
    {
        var meta = Deserialize(notification.Metadata);
        var displayName = string.IsNullOrWhiteSpace(meta.DisplayName) ? meta.UserName : meta.DisplayName;
        var appBaseUrl = ResolveBaseUrl();

        var plain =
            $"Hi {displayName},\n\nWelcome to GameGuild. Your account is ready to use.\n\nSign in: {appBaseUrl}\n\nSee you there.";
        var html =
            $"<p>Hi {WebUtility.HtmlEncode(displayName)},</p><p>Welcome to GameGuild. Your account is ready to use.</p><p><a href=\"{WebUtility.HtmlEncode(appBaseUrl)}\">Open GameGuild</a></p><p>See you there.</p>";

        var (finalPlain, finalHtml) = MergeFooter(plain, html, footerService.Build(notification));
        var message = new EmailMessage(string.Empty, "Welcome to GameGuild", finalPlain, finalHtml, displayName);
        return Task.FromResult<EmailMessage?>(message);
    }

    private string ResolveBaseUrl()
    {
        var appBaseUrl = configuration["App:BaseUrl"];
        return string.IsNullOrWhiteSpace(appBaseUrl) ? "http://localhost:3000" : appBaseUrl.TrimEnd('/');
    }

    private static WelcomeMetadata Deserialize(string? metadata)
    {
        if (string.IsNullOrWhiteSpace(metadata))
        {
            return WelcomeMetadata.Empty;
        }

        try
        {
            return JsonSerializer.Deserialize<WelcomeMetadata>(metadata, JsonOptions) ?? WelcomeMetadata.Empty;
        }
        catch (JsonException)
        {
            return WelcomeMetadata.Empty;
        }
    }

    private sealed record WelcomeMetadata(string? UserName, string? DisplayName)
    {
        public static WelcomeMetadata Empty { get; } = new(null, null);
    }
}

/// <summary>
/// Renders the email-address verification email. TRANSACTIONAL: never unsubscribable, no footer.
/// Metadata JSON: <c>{ "token": string, "email": string, "userName": string }</c>.
/// </summary>
public sealed class EmailVerificationRenderer(
    IEmailFooterService footerService,
    IConfiguration configuration,
    NotificationMetadataProtector metadataProtector) : EmailRendererBase, IEmailRenderer
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public NotificationType Type => NotificationType.EmailVerification;

    public Task<EmailMessage?> RenderAsync(Notification notification, CancellationToken cancellationToken = default)
    {
        var meta = Deserialize(metadataProtector.GetForRendering(notification, Type));
        if (string.IsNullOrWhiteSpace(meta.Token) || string.IsNullOrWhiteSpace(meta.Email))
        {
            throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
        }
        var appBaseUrl = ResolveBaseUrl();
        var verificationLink = $"{appBaseUrl}/verify-email?token={meta.Token}";
        var recipientName = string.IsNullOrWhiteSpace(meta.UserName) ? meta.Email : meta.UserName;

        var plain =
            $"Hi {recipientName},\n\nPlease verify your GameGuild email address by visiting:\n{verificationLink}\n\nIf the link does not work, copy this verification token and paste it on the verification page:\n{meta.Token}\n\nIf you did not request this, you can ignore this email.";
        var html =
            $"<p>Hi {WebUtility.HtmlEncode(recipientName)},</p><p>Please verify your GameGuild email address by visiting the link below:</p><p><a href=\"{WebUtility.HtmlEncode(verificationLink)}\">Verify your email address</a></p><p>If the link does not work, copy this verification token and paste it on the verification page:</p><p><code>{WebUtility.HtmlEncode(meta.Token)}</code></p><p>If you did not request this, you can ignore this email.</p>";

        var (finalPlain, finalHtml) = MergeFooter(plain, html, footerService.Build(notification));
        var message = new EmailMessage(string.Empty, "Verify your GameGuild email address", finalPlain, finalHtml, recipientName);
        return Task.FromResult<EmailMessage?>(message);
    }

    private string ResolveBaseUrl()
    {
        var appBaseUrl = configuration["App:BaseUrl"];
        return string.IsNullOrWhiteSpace(appBaseUrl) ? "http://localhost:3000" : appBaseUrl.TrimEnd('/');
    }

    private static EmailVerificationMetadata Deserialize(string? metadata)
    {
        if (string.IsNullOrWhiteSpace(metadata))
        {
            return EmailVerificationMetadata.Empty;
        }

        try
        {
            return JsonSerializer.Deserialize<EmailVerificationMetadata>(metadata, JsonOptions) ?? EmailVerificationMetadata.Empty;
        }
        catch (JsonException)
        {
            return EmailVerificationMetadata.Empty;
        }
    }

    private sealed record EmailVerificationMetadata(string? Token, string? Email, string? UserName)
    {
        public static EmailVerificationMetadata Empty { get; } = new(null, null, null);
    }
}

/// <summary>
/// Renders the password-reset email. TRANSACTIONAL: never unsubscribable, no footer.
/// Metadata JSON: <c>{ "token": string, "email": string, "userName": string }</c>.
/// </summary>
public sealed class PasswordResetRenderer(
    IEmailFooterService footerService,
    IConfiguration configuration,
    NotificationMetadataProtector metadataProtector) : EmailRendererBase, IEmailRenderer
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public NotificationType Type => NotificationType.PasswordReset;

    public Task<EmailMessage?> RenderAsync(Notification notification, CancellationToken cancellationToken = default)
    {
        var meta = Deserialize(metadataProtector.GetForRendering(notification, Type));
        if (string.IsNullOrWhiteSpace(meta.Token) || string.IsNullOrWhiteSpace(meta.Email))
        {
            throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
        }
        var appBaseUrl = ResolveBaseUrl();
        var resetLink = $"{appBaseUrl}/reset-password?token={meta.Token}";
        var recipientName = string.IsNullOrWhiteSpace(meta.UserName) ? meta.Email : meta.UserName;
        var encodedName = WebUtility.HtmlEncode(recipientName);
        var encodedLink = WebUtility.HtmlEncode(resetLink);

        var plain =
            $"Hi {recipientName},\n\nReset your GameGuild password by visiting:\n{resetLink}\n\nIf you did not request this, you can ignore this email.";
        var html =
            $"<p>Hi {encodedName},</p><p>Reset your GameGuild password by visiting the link below:</p><p><a href=\"{encodedLink}\">Reset your password</a></p><p>If you did not request this, you can ignore this email.</p>";

        var (finalPlain, finalHtml) = MergeFooter(plain, html, footerService.Build(notification));
        var message = new EmailMessage(string.Empty, "Reset your GameGuild password", finalPlain, finalHtml, recipientName);
        return Task.FromResult<EmailMessage?>(message);
    }

    private string ResolveBaseUrl()
    {
        var appBaseUrl = configuration["App:BaseUrl"];
        return string.IsNullOrWhiteSpace(appBaseUrl) ? "http://localhost:3000" : appBaseUrl.TrimEnd('/');
    }

    private static PasswordResetMetadata Deserialize(string? metadata)
    {
        if (string.IsNullOrWhiteSpace(metadata))
        {
            return PasswordResetMetadata.Empty;
        }

        try
        {
            return JsonSerializer.Deserialize<PasswordResetMetadata>(metadata, JsonOptions) ?? PasswordResetMetadata.Empty;
        }
        catch (JsonException)
        {
            return PasswordResetMetadata.Empty;
        }
    }

    private sealed record PasswordResetMetadata(string? Token, string? Email, string? UserName)
    {
        public static PasswordResetMetadata Empty { get; } = new(null, null, null);
    }
}

/// <summary>
/// Renders the magic sign-in link email. TRANSACTIONAL: never unsubscribable, no footer.
/// Metadata JSON: <c>{ "token": string, "email": string, "userName": string, "redirectTo": string, "locale": string }</c>.
/// </summary>
public sealed class MagicLinkRenderer(
    IEmailFooterService footerService,
    IConfiguration configuration,
    NotificationMetadataProtector metadataProtector) : EmailRendererBase, IEmailRenderer
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public NotificationType Type => NotificationType.MagicLink;

    public Task<EmailMessage?> RenderAsync(Notification notification, CancellationToken cancellationToken = default)
    {
        var meta = Deserialize(metadataProtector.GetForRendering(notification, Type));
        if (string.IsNullOrWhiteSpace(meta.Token) || string.IsNullOrWhiteSpace(meta.Email))
        {
            throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
        }
        var appBaseUrl = ResolveBaseUrl();
        var localePrefix = meta.Locale switch
        {
            "pt-BR" => "/pt-BR",
            _ => string.Empty
        };
        var magicLink = $"{appBaseUrl}{localePrefix}/magic-link?token={Uri.EscapeDataString(meta.Token ?? string.Empty)}";
        if (!string.IsNullOrWhiteSpace(meta.RedirectTo))
        {
            magicLink += $"&redirectTo={Uri.EscapeDataString(meta.RedirectTo)}";
        }
        var recipientName = string.IsNullOrWhiteSpace(meta.UserName) ? meta.Email : meta.UserName;

        var plain =
            $"Hi {recipientName},\n\nSign in to GameGuild with this magic link:\n{magicLink}\n\nIf you did not request this, you can ignore this email.";
        var html =
            $"<p>Hi {WebUtility.HtmlEncode(recipientName)},</p><p>Sign in to GameGuild with the link below:</p><p><a href=\"{WebUtility.HtmlEncode(magicLink)}\">Sign in to GameGuild</a></p><p>If you did not request this, you can ignore this email.</p>";

        var (finalPlain, finalHtml) = MergeFooter(plain, html, footerService.Build(notification));
        var message = new EmailMessage(string.Empty, "Your GameGuild sign-in link", finalPlain, finalHtml, recipientName);
        return Task.FromResult<EmailMessage?>(message);
    }

    private string ResolveBaseUrl()
    {
        var appBaseUrl = configuration["App:BaseUrl"];
        return string.IsNullOrWhiteSpace(appBaseUrl) ? "http://localhost:3000" : appBaseUrl.TrimEnd('/');
    }

    private static MagicLinkMetadata Deserialize(string? metadata)
    {
        if (string.IsNullOrWhiteSpace(metadata))
        {
            return MagicLinkMetadata.Empty;
        }

        try
        {
            return JsonSerializer.Deserialize<MagicLinkMetadata>(metadata, JsonOptions) ?? MagicLinkMetadata.Empty;
        }
        catch (JsonException)
        {
            return MagicLinkMetadata.Empty;
        }
    }

    private sealed record MagicLinkMetadata(string? Token, string? Email, string? UserName, string? RedirectTo, string? Locale)
    {
        public static MagicLinkMetadata Empty { get; } = new(null, null, null, null, null);
    }
}

/// <summary>
/// Renders the one-time email sign-in code email. TRANSACTIONAL: never unsubscribable, no footer.
/// Metadata JSON: <c>{ "code": string, "email": string, "userName": string }</c>.
/// </summary>
public sealed class EmailCodeRenderer(
    IEmailFooterService footerService,
    NotificationMetadataProtector metadataProtector) : EmailRendererBase, IEmailRenderer
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public NotificationType Type => NotificationType.EmailCode;

    public Task<EmailMessage?> RenderAsync(Notification notification, CancellationToken cancellationToken = default)
    {
        var meta = Deserialize(metadataProtector.GetForRendering(notification, Type));
        if (string.IsNullOrWhiteSpace(meta.Code) || string.IsNullOrWhiteSpace(meta.Email))
        {
            throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
        }

        if (!string.IsNullOrWhiteSpace(meta.Purpose))
        {
            if (meta.Purpose == "step-up")
            {
                // #1380: a code typed in a live session to confirm a sensitive change. It is
                // not a sign-in code, and an unexpected one means an authenticated session —
                // possibly not the owner's — asked for the change.
                if (meta.ExpiresAt is not { } stepUpExpiry || stepUpExpiry.Offset != TimeSpan.Zero)
                {
                    throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
                }
                var stepUpUntil = stepUpExpiry.UtcDateTime.ToString("yyyy-MM-dd HH:mm:ss 'UTC'", CultureInfo.InvariantCulture);
                var warning = "If you did not ask for this code, someone with access to your account did: " +
                    "sign out of your other sessions and change your password.";
                var stepUpPlain =
                    $"Use this one-time code to confirm the change you just asked for: {meta.Code}. " +
                    $"It expires at {stepUpUntil}. Never share this code.\n\n{warning}";
                var stepUpHtml =
                    $"<p>Use this one-time code to confirm the change you just asked for:</p>" +
                    $"<p><code>{WebUtility.HtmlEncode(meta.Code)}</code></p>" +
                    $"<p>It expires at {stepUpUntil}. Never share this code.</p><p>{warning}</p>";
                // The renderer names no recipient: the dispatch sweep fills in the
                // address named on the notification row.
                return Task.FromResult<EmailMessage?>(new EmailMessage(string.Empty, "Confirm your change", stepUpPlain, stepUpHtml));
            }

            if (meta.Purpose == "email-change")
            {
                // #1380, part D.3: the code that lets an account adopt this address as its
                // sign-in email. Receiving it is the proof of this mailbox.
                if (meta.ExpiresAt is not { } changeExpiry || changeExpiry.Offset != TimeSpan.Zero)
                {
                    throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
                }

                var changeUntil = changeExpiry.UtcDateTime.ToString("yyyy-MM-dd HH:mm:ss 'UTC'", CultureInfo.InvariantCulture);
                var changeWarning = "If you did not ask for this, ignore this email: nothing changes unless the code is confirmed.";
                var changePlain =
                    $"Use this one-time code to confirm that {meta.Email} is your new GameGuild sign-in email: {meta.Code}. " +
                    $"It expires at {changeUntil}. Never share this code.\n\n{changeWarning}";
                var changeHtml =
                    $"<p>Use this one-time code to confirm that <strong>{WebUtility.HtmlEncode(meta.Email)}</strong> is your new GameGuild sign-in email:</p>" +
                    $"<p><code>{WebUtility.HtmlEncode(meta.Code)}</code></p>" +
                    $"<p>It expires at {changeUntil}. Never share this code.</p><p>{changeWarning}</p>";
                return Task.FromResult<EmailMessage?>(new EmailMessage(string.Empty, "Confirm your new sign-in email", changePlain, changeHtml));
            }

            if (meta.Purpose != "orchestrated-risk" || meta.ExpiresAt is not { } expiry || expiry.Offset != TimeSpan.Zero)
            {
                throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
            }
            var until = expiry.UtcDateTime.ToString("yyyy-MM-dd HH:mm:ss 'UTC'", CultureInfo.InvariantCulture);
            var riskPlain = $"Use this one-time code to verify your sign-in: {meta.Code}. It expires at {until}. Never share this code.";
            var riskHtml = $"<p>Use this one-time code to verify your sign-in:</p><p><code>{WebUtility.HtmlEncode(meta.Code)}</code></p><p>It expires at {until}. Never share this code.</p>";
            return Task.FromResult<EmailMessage?>(new EmailMessage(string.Empty, "Verify your sign-in", riskPlain, riskHtml, meta.Email));
        }

        var recipientName = string.IsNullOrWhiteSpace(meta.UserName) ? meta.Email : meta.UserName;
        var encodedName = WebUtility.HtmlEncode(recipientName);
        var encodedCode = WebUtility.HtmlEncode(meta.Code);

        var plain =
            $"Hi {recipientName},\n\nUse this one-time code to sign in to GameGuild:\n{meta.Code}\n\nThe code expires in 10 minutes and can only be used once. If you did not request it, you can ignore this email.";
        var html =
            $"<p>Hi {encodedName},</p><p>Use this one-time code to sign in to GameGuild:</p><p style=\"font-size:1.5em;letter-spacing:0.3em;\">{encodedCode}</p><p>The code expires in 10 minutes and can only be used once. If you did not request it, you can ignore this email.</p>";

        var (finalPlain, finalHtml) = MergeFooter(plain, html, footerService.Build(notification));
        var message = new EmailMessage(string.Empty, "Your GameGuild sign-in code", finalPlain, finalHtml, recipientName);
        return Task.FromResult<EmailMessage?>(message);
    }

    private static EmailCodeMetadata Deserialize(string? metadata)
    {
        if (string.IsNullOrWhiteSpace(metadata))
        {
            return EmailCodeMetadata.Empty;
        }

        try
        {
            return JsonSerializer.Deserialize<EmailCodeMetadata>(metadata, JsonOptions) ?? EmailCodeMetadata.Empty;
        }
        catch (JsonException)
        {
            return EmailCodeMetadata.Empty;
        }
    }

    private sealed record EmailCodeMetadata(string? Code, string? Email, string? UserName, string? Purpose, DateTimeOffset? ExpiresAt)
    {
        public static EmailCodeMetadata Empty { get; } = new(null, null, null, null, null);
    }
}
/// <summary>
/// Renders the lost-MFA-device recovery-started email. TRANSACTIONAL: never unsubscribable, no footer.
/// Metadata JSON: <c>{ "token": string, "email": string, "userName": string, "cooldownEndsAt": string }</c>.
/// </summary>
public sealed class MfaRecoveryRenderer(
    IEmailFooterService footerService,
    IConfiguration configuration,
    NotificationMetadataProtector metadataProtector) : EmailRendererBase, IEmailRenderer
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public NotificationType Type => NotificationType.MfaRecovery;

    public Task<EmailMessage?> RenderAsync(Notification notification, CancellationToken cancellationToken = default)
    {
        var meta = Deserialize(metadataProtector.GetForRendering(notification, Type));
        if (string.IsNullOrWhiteSpace(meta.Token) || string.IsNullOrWhiteSpace(meta.Email))
        {
            throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
        }
        var appBaseUrl = ResolveBaseUrl();
        var link = $"{appBaseUrl}/auth/mfa-recovery?token={Uri.EscapeDataString(meta.Token)}";
        var cooldownEndsAt = DateTimeOffset.TryParse(meta.CooldownEndsAt, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var parsed)
            ? parsed
            : (DateTimeOffset?)null;
        var cooldownText = cooldownEndsAt is { } endsAt ? $"{endsAt:u} (UTC)" : "the announced cooling-off period";
        var recipientName = string.IsNullOrWhiteSpace(meta.UserName) ? meta.Email : meta.UserName;
        var encodedName = WebUtility.HtmlEncode(recipientName);
        var encodedLink = WebUtility.HtmlEncode(link);

        var plain =
            $"Hi {recipientName},\n\nA request to reset the multi-factor authentication on your account was received.\n\n" +
            $"For your security, this request becomes actionable after {cooldownText}.\n\n" +
            $"After that time, open this link to continue: {link}\n\n" +
            "If you did not request this, you can ignore this email; nothing will change on your account.";
        var html =
            $"<p>Hi {encodedName},</p>" +
            $"<p>A request to reset the multi-factor authentication on your account was received.</p>" +
            $"<p>For your security, this request becomes actionable after {WebUtility.HtmlEncode(cooldownText)}.</p>" +
            $"<p>After that time, open this link to continue: <a href=\"{encodedLink}\">continue MFA recovery</a></p>" +
            "<p>If you did not request this, you can ignore this email; nothing will change on your account.</p>";

        var (finalPlain, finalHtml) = MergeFooter(plain, html, footerService.Build(notification));
        var message = new EmailMessage(string.Empty, "Multi-factor authentication recovery requested", finalPlain, finalHtml, recipientName);
        return Task.FromResult<EmailMessage?>(message);
    }

    private string ResolveBaseUrl()
    {
        var appBaseUrl = configuration["App:BaseUrl"];
        return string.IsNullOrWhiteSpace(appBaseUrl) ? "http://localhost:3000" : appBaseUrl.TrimEnd('/');
    }

    private static MfaRecoveryMetadata Deserialize(string? metadata)
    {
        if (string.IsNullOrWhiteSpace(metadata))
        {
            return MfaRecoveryMetadata.Empty;
        }

        try
        {
            return JsonSerializer.Deserialize<MfaRecoveryMetadata>(metadata, JsonOptions) ?? MfaRecoveryMetadata.Empty;
        }
        catch (JsonException)
        {
            return MfaRecoveryMetadata.Empty;
        }
    }

    private sealed record MfaRecoveryMetadata(string? Token, string? Email, string? UserName, string? CooldownEndsAt)
    {
        public static MfaRecoveryMetadata Empty { get; } = new(null, null, null, null);
    }
}

/// <summary>
/// Renders the MFA recovery confirmation email. TRANSACTIONAL: never unsubscribable, no footer.
/// Metadata JSON: <c>{ "token": string, "email": string, "userName": string }</c>.
/// </summary>
public sealed class MfaRecoveryConfirmationRenderer(
    IEmailFooterService footerService,
    IConfiguration configuration,
    NotificationMetadataProtector metadataProtector) : EmailRendererBase, IEmailRenderer
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public NotificationType Type => NotificationType.MfaRecoveryConfirmation;

    public Task<EmailMessage?> RenderAsync(Notification notification, CancellationToken cancellationToken = default)
    {
        var meta = Deserialize(metadataProtector.GetForRendering(notification, Type));
        if (string.IsNullOrWhiteSpace(meta.Token) || string.IsNullOrWhiteSpace(meta.Email))
        {
            throw new InvalidOperationException("Notification credential metadata is invalid or unavailable.");
        }
        var appBaseUrl = ResolveBaseUrl();
        var link = $"{appBaseUrl}/auth/mfa-recovery?confirm={Uri.EscapeDataString(meta.Token)}";
        var recipientName = string.IsNullOrWhiteSpace(meta.UserName) ? meta.Email : meta.UserName;
        var encodedName = WebUtility.HtmlEncode(recipientName);
        var encodedLink = WebUtility.HtmlEncode(link);

        var plain =
            $"Hi {recipientName},\n\nYour multi-factor authentication recovery request is ready to complete.\n\n" +
            $"Open this link to confirm and disable multi-factor authentication: {link}\n\n" +
            "The link expires in one hour. If you did not request this, ignore this email.";
        var html =
            $"<p>Hi {encodedName},</p>" +
            "<p>Your multi-factor authentication recovery request is ready to complete.</p>" +
            $"<p><a href=\"{encodedLink}\">Confirm MFA recovery</a></p>" +
            "<p>The link expires in one hour. If you did not request this, ignore this email.</p>";

        var (finalPlain, finalHtml) = MergeFooter(plain, html, footerService.Build(notification));
        var message = new EmailMessage(string.Empty, "Confirm multi-factor authentication recovery", finalPlain, finalHtml, recipientName);
        return Task.FromResult<EmailMessage?>(message);
    }

    private string ResolveBaseUrl()
    {
        var appBaseUrl = configuration["App:BaseUrl"];
        return string.IsNullOrWhiteSpace(appBaseUrl) ? "http://localhost:3000" : appBaseUrl.TrimEnd('/');
    }

    private static MfaRecoveryConfirmationMetadata Deserialize(string? metadata)
    {
        if (string.IsNullOrWhiteSpace(metadata))
        {
            return MfaRecoveryConfirmationMetadata.Empty;
        }

        try
        {
            return JsonSerializer.Deserialize<MfaRecoveryConfirmationMetadata>(metadata, JsonOptions) ?? MfaRecoveryConfirmationMetadata.Empty;
        }
        catch (JsonException)
        {
            return MfaRecoveryConfirmationMetadata.Empty;
        }
    }

    private sealed record MfaRecoveryConfirmationMetadata(string? Token, string? Email, string? UserName)
    {
        public static MfaRecoveryConfirmationMetadata Empty { get; } = new(null, null, null);
    }
}
