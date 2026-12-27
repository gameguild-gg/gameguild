using System.Diagnostics;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using GameGuild.Configuration.ApplicationLayer;
using GameGuild.CQRS;
using GameGuild.Email;
using GameGuild.Identity.Users;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace GameGuild.Identity.Authentication;

/// <summary>
/// Local authentication: sign-in, sign-up, refresh token rotation, token revocation
/// </summary>
public class LocalAuthService(
    IUserRepository userRepository,
    IRefreshTokenRepository refreshTokenRepository,
    IRefreshTokenLineageRepository tokenLineageRepository,
    IJwtTokenService jwtTokenService,
    IRefreshTokenHasher refreshTokenHasher,
    IConfiguration configuration,
    IAuthAttemptService authAttemptService,
    IPasswordHasher passwordHasher,
#pragma warning disable CS9113 // Parameter is unread - reserved for future use
    IAuthenticationAnomalyDetectionService anomalyDetectionService,
#pragma warning restore CS9113
    IUserEnumerationProtectionService enumerationProtection,
    IHttpContextAccessor httpContextAccessor,
    ILogger<LocalAuthService> logger,
    ISender sender,
    ISessionManagementService sessionManagementService,
    ISignInMfaService signInMfa,
    IOptions<JwtOptions>? jwtOptions = null,
    IAuthenticationAuditEventSink? auditEventSink = null,
    IRefreshTokenLifecycleRecorder? lifecycleRecorder = null,
    TimeProvider? timeProvider = null,
    IOptions<SignInComplianceGateOptions>? complianceGateOptions = null,
    ISignInCompliancePolicy? compliancePolicy = null,
    ISuspiciousLoginAlertPublisher? suspiciousLoginAlerts = null,
    IOptions<LocalSignInPolicyOptions>? localSignInPolicyOptions = null,
    IGeoFencingService? geoFencingService = null,
    IOptions<GeoFencingOptions>? geoFencingOptions = null,
    IOptions<PasswordAgePolicyOptions>? passwordAgeOptions = null,
    IIpBlocklistService? ipBlocklistService = null,
    IOptions<IpBlocklistOptions>? ipBlocklistOptions = null,
    IAuthenticationAttemptRepository? attemptRepository = null,
    AuthenticationSecurityOptions? authenticationSecurityOptions = null,
    IPublisher? eventPublisher = null,
    ITenantMaintenanceStateService? tenantMaintenanceState = null
) : ILocalAuthService
{
    private const string ComplianceDeniedAuditAction = "Authentication.ComplianceDenied";
    private const string ComplianceChallengeAuditAction = "Authentication.ComplianceChallengeRequired";
    private const string GeoFenceDeniedAuditAction = "Authentication.GeoFenceDenied";
    private const string GeoFenceStepUpAuditAction = "Authentication.GeoFenceStepUpRequired";
    private const string IpBlocklistDeniedAuditAction = "Authentication.IpBlocklistDenied";
    private const string IpBlocklistStepUpAuditAction = "Authentication.IpBlocklistStepUpRequired";

    /// <summary>
    ///     Window over which failed attempts count toward the progressive sign-in delay
    ///     (issue #1084); matches the account-lockout failure window.
    /// </summary>
    private static readonly TimeSpan ProgressiveDelayWindow = TimeSpan.FromHours(1);

    public async Task<SignInResponse> LocalSignInAsync(LocalSignInRequest request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);
        cancellationToken.ThrowIfCancellationRequested();
        var httpContext = httpContextAccessor.HttpContext;
        var timingOrigin = request.TimingOrigin ?? request.TimingWindow?.Origin
            ?? AuthenticationTimingOrigin.GetOrStartForRequest(httpContext, timeProvider);
        var stopwatch = Stopwatch.StartNew();
        var ipAddress = authAttemptService.GetClientIpAddress(httpContext);
        var userAgent = httpContext?.Request.Headers.UserAgent.ToString() ?? string.Empty;
        var deviceFingerprint = httpContext?.Request.Headers["X-Device-Fingerprint"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(deviceFingerprint))
        {
            deviceFingerprint = request.DeviceFingerprint;
        }

        // Digest of the candidate password for breached-password (credential-stuffing)
        // threat-intelligence matching. Only the digest travels on the attempt context;
        // it is never persisted or logged.
        var candidatePasswordSha256Hex = ComputePasswordSha256Hex(request.Password);

#pragma warning disable IDE0059 // Unnecessary assignment - Initial null IS used in failure path at RecordFailedAttempt
        Guid? userId = null;
#pragma warning restore IDE0059
        var credentialWorkCompleted = false;
        var timingAttempted = false;
        var authenticationSucceeded = false;
        int? verifiedTokenVersion = null;
        string? failureReason = null;

        Task CompleteTimingOnceAsync()
        {
            if (timingAttempted)
            {
                return Task.CompletedTask;
            }
            timingAttempted = true;
            return CompleteAuthenticationTimingAsync(timingOrigin, credentialWorkCompleted, cancellationToken);
        }

        try
        {
            // Proactive IP blocklist (issue #1089): known-attacker addresses are rejected
            // (or forced through step-up) before any credential work runs. Lookups fail
            // open so an unavailable cache can never take sign-in down with it.
            var ipBlocklistSettings = ipBlocklistOptions?.Value ?? new IpBlocklistOptions();
            IpBlocklistEntry? ipBlocklistMatch = null;
            if (ipBlocklistSettings.Enabled && ipBlocklistService is not null && !string.IsNullOrWhiteSpace(ipAddress))
            {
                ipBlocklistMatch = await ipBlocklistService
                    .FindEntryAsync(ipAddress, cancellationToken)
                    .ConfigureAwait(false);
            }

            if (ipBlocklistMatch is not null && ipBlocklistSettings.Mode == IpBlocklistEnforcementMode.Block)
            {
                await RecordComplianceAuditEventAsync(
                    IpBlocklistDeniedAuditAction,
                    userId,
                    request.TenantId,
                    ipAddress,
                    userAgent,
                    "IpBlocklistMatch",
                    SignInComplianceGateMode.Enforce).ConfigureAwait(false);
                logger.LogWarning(
                    "Sign-in denied by the IP blocklist for IP {IpAddress}",
                    LogRedaction.MaskIpAddress(ipAddress));
                throw new AccessDeniedException("Sign-in denied by the IP blocklist.");
            }

            // Progressive delay (issue #1084): throttle attempts against an account with
            // recent failures BEFORE any credential work. Applied per account identifier
            // (not per source IP) so distributed attacks against one account are slowed
            // by the account itself. Runs after the admission lockout filter, which still
            // handles the hard lockout; counting failures fail open (no delay).
            await ApplyProgressiveDelayAsync(request.Email, cancellationToken).ConfigureAwait(false);

            // Lookup user from database
            var normalizedEmail = request.Email.ToLowerInvariant();
            var user = request.CredentialResolutionFailed ? null
                : request.ResolvedUserId.HasValue
                    ? await userRepository.GetByIdAsync(request.ResolvedUserId.Value, cancellationToken).ConfigureAwait(false)
                    : await userRepository.GetByEmailAsync(normalizedEmail, cancellationToken).ConfigureAwait(false);
            cancellationToken.ThrowIfCancellationRequested();

            // Verify password if user exists
            if (user != null)
            {
                // Known-account failures still need an identity for risk analysis and owner alerts.
                userId = user.Id;
                var versionAtVerification = user.TokenVersion;
                var verification = !user.HasPassword ? default
                    : passwordHasher is IPasswordVerificationWork workAwareHasher
                        ? workAwareHasher.VerifyPasswordWithWork(user.PasswordHash!, request.Password)
                        : new PasswordVerificationResult(passwordHasher.VerifyPassword(user.PasswordHash!, request.Password), false);
                credentialWorkCompleted = verification.WorkPerformed;
                var passwordValid = verification.IsValid;

                if (passwordValid)
                {
                    authenticationSucceeded = true;
                    verifiedTokenVersion = versionAtVerification;
                    logger.LogInformation("First factor verified for user {UserId}", userId);
                }
                else
                {
                    failureReason = "InvalidCredentials";
                    logger.LogWarning("Invalid password for user {UserId}", user.Id);
                }
            }
            else
            {
                failureReason = "InvalidCredentials";
                logger.LogWarning("Authentication account could not be resolved");
            }

            cancellationToken.ThrowIfCancellationRequested();
            if (!authenticationSucceeded)
            {
                try
                {
                    await authAttemptService.RecordFailedAttemptAsync(request.Email, userId, ipAddress, userAgent, failureReason!, stopwatch.Elapsed).ConfigureAwait(false);
                }
                catch (Exception exception)
                {
                    // Risk analysis and central audit must still run when the local attempt service is unavailable.
                    logger.LogError("Could not record failed authentication attempt for user {UserId}: {ErrorType}", userId, exception.GetType().FullName);
                }

                // In-process failure telemetry (issue #1199): the event carries the failure
                // reason and request context; the caller still receives only the generic
                // enumeration-protected message thrown below.
                await AuthenticationEventDispatch.PublishAsync(
                    eventPublisher,
                    new AuthenticationFailedEvent(request.Email, failureReason ?? "InvalidCredentials", ipAddress, userAgent, SystemClock.UtcNow),
                    logger,
                    cancellationToken).ConfigureAwait(false);

                var failedAttemptContext = CreateAttemptContext(
                    request.Email, userId, ipAddress, userAgent, request.TenantId, deviceFingerprint, candidatePasswordSha256Hex);
                var failedAttemptAnalysis = await AnalyzeAttemptForAuditAsync(failedAttemptContext).ConfigureAwait(false);
                if (failedAttemptAnalysis is { IsAnomalous: true })
                {
                    await RecordRiskAuditEventAsync(
                        "Authentication.ThreatDetected",
                        userId,
                        request.TenantId,
                        ipAddress,
                        userAgent,
                        failureReason,
                        failedAttemptAnalysis).ConfigureAwait(false);
                }

                // Brute force against a known account must reach the owner even when the attempt
                // fails. The publisher gates on the configured severity (High by default).
                if (failedAttemptAnalysis is not null
                    && userId.HasValue
                    && failedAttemptAnalysis.DetectedAnomalies.Contains(SecurityAlertKinds.BruteForceDetected, StringComparer.Ordinal))
                {
                    await RecordSuspiciousLoginAlertAsync(
                        userId, request.TenantId, failedAttemptAnalysis, SecurityAlertKinds.BruteForceDetected, cancellationToken).ConfigureAwait(false);
                }

                await CompleteTimingOnceAsync().ConfigureAwait(false);
                throw new UnauthorizedAccessException(enumerationProtection.GetGenericErrorMessage("login"));
            }

            await CompleteTimingOnceAsync().ConfigureAwait(false);
            var authenticatedUserId = userId ?? throw new InvalidOperationException("A successful authentication must have a user ID.");

            // Analyze login attempt for anomalies
            var attemptContext = CreateAttemptContext(
                request.Email, userId, ipAddress, userAgent, request.TenantId, deviceFingerprint, candidatePasswordSha256Hex);

            var anomalyResult = await anomalyDetectionService.AnalyzeLoginAttemptAsync(attemptContext).ConfigureAwait(false);
            var behavioralAnalysis = await AnalyzeBehavioralPatternsForAuditAsync(authenticatedUserId, attemptContext).ConfigureAwait(false);

            // A blocklisted IP in step-up mode forces additional verification even when the
            // anomaly score alone would not (issue #1089).
            var requiresStepUp = ipBlocklistMatch is not null || anomalyResult.RiskLevel >= RiskLevel.High;
            if (ipBlocklistMatch is not null)
            {
                await RecordComplianceAuditEventAsync(
                    IpBlocklistStepUpAuditAction,
                    userId,
                    request.TenantId,
                    ipAddress,
                    userAgent,
                    "IpBlocklistMatch",
                    SignInComplianceGateMode.ChallengeOnly).ConfigureAwait(false);
            }
            if (requiresStepUp)
            {
                await RecordRiskAuditEventAsync(
                    "Authentication.StepUpRequired",
                    userId,
                    request.TenantId,
                    ipAddress,
                    userAgent,
                    "StepUpRequired",
                    anomalyResult,
                    authenticationSucceeded: false,
                    behavioralAnalysis: behavioralAnalysis).ConfigureAwait(false);

                // The step-up challenge is a confirmed high-risk signal: alert the account owner.
                await RecordSuspiciousLoginAlertAsync(
                    userId, request.TenantId, anomalyResult, SecurityAlertKinds.LoginStepUpRequired, cancellationToken).ConfigureAwait(false);
            }

            var deviceInfo = new DeviceInfo
            {
                Fingerprint = string.IsNullOrWhiteSpace(deviceFingerprint) ? Guid.NewGuid().ToString() : deviceFingerprint,
                IpAddress = ipAddress, UserAgent = userAgent, DeviceName = "Test Device", DeviceType = "Web"
            };
            var authenticatedVersion = verifiedTokenVersion
                ?? throw new InvalidOperationException("The first factor must capture an account version.");
            var authenticatedUser = await userRepository.GetByIdAsync(authenticatedUserId, cancellationToken).ConfigureAwait(false);
            if (authenticatedUser is null || authenticatedUser.IsDeleted || !authenticatedUser.ValidateForAuthentication(authenticatedVersion).IsSuccess)
            {
                throw new UnauthorizedAccessException(enumerationProtection.GetGenericErrorMessage("login"));
            }
            await DefaultTenantMembershipProvisioner.EnsureAsync(sender, authenticatedUserId, cancellationToken).ConfigureAwait(false);
            var tenantAccessContext = await ResolveTenantAccessContextAsync(authenticatedUserId, request.TenantId, cancellationToken).ConfigureAwait(false);
            RequireActiveTenantAccess(tenantAccessContext);
            // Issue #1134: with the tenant resolved and the first factor verified, refuse
            // non-admin sign-ins while the tenant holds an open maintenance window. Tenant
            // admins (Owner/Admin) and platform SystemAdmins keep access so they can verify
            // the tenant before reopening it.
            await EnforceTenantMaintenanceAsync(tenantAccessContext, request.Email, authenticatedUserId, ipAddress, userAgent, stopwatch, cancellationToken).ConfigureAwait(false);
            // Evaluate server configuration using the resolved active tenant, never a caller-supplied policy.
            var localSignInPolicy = localSignInPolicyOptions?.Value ?? new LocalSignInPolicyOptions();
            if (localSignInPolicy.RequiresVerifiedEmail(tenantAccessContext.TenantId) && !authenticatedUser.IsEmailVerified)
            {
                // #1298 J1: a structured interrupt, like the MFA one. The password was
                // accepted, so telling this user to verify is not an account-existence
                // oracle: an unknown account or a wrong password never reaches this point.
                // No credentials are issued and no session is created.
                logger.LogInformation(
                    "Sign-in interrupted for user {UserId}: the sign-in policy requires a verified email",
                    authenticatedUserId);
                return new SignInResponse
                {
                    Success = false,
                    Message = "Email verification required",
                    EmailVerificationRequired = true,
                    UserId = authenticatedUserId,
                    Email = authenticatedUser.Email ?? string.Empty
                };
            }

            // Optional password age / rotation policy (issue #1088): evaluated after the
            // first factor is verified, so disclosing the expiry never leaks whether an
            // account exists. Rotation happens through the existing password-reset flow;
            // password reuse is already blocked by PasswordHistoryPolicy on every change.
            var passwordAgePolicy = passwordAgeOptions?.Value ?? new PasswordAgePolicyOptions();
            if (PasswordAgePolicy.IsExpired(authenticatedUser, tenantAccessContext.TenantId, passwordAgePolicy, SystemClock.UtcNow))
            {
                try
                {
                    await authAttemptService.RecordFailedAttemptAsync(
                        request.Email, authenticatedUserId, ipAddress, userAgent, "PasswordExpired", stopwatch.Elapsed)
                        .ConfigureAwait(false);
                }
                catch (Exception exception)
                {
                    logger.LogError("Could not record password-expired attempt for user {UserId}: {ErrorType}",
                        authenticatedUserId, exception.GetType().FullName);
                }

                logger.LogInformation("Sign-in rejected for user {UserId}: password exceeded the maximum age", authenticatedUserId);
                throw new UnauthorizedAccessException(
                    "Your password has expired. Use the password reset flow to set a new password.");
            }
            // Sign-in compliance gate (issue #267): after credential validation and tenant
            // access are confirmed, but before any token is generated or any session is
            // created, the compliance policy decides whether the sign-in may proceed.
            var complianceGate = complianceGateOptions?.Value ?? SignInComplianceGateOptions.Disabled;
            if (complianceGate.IsActive)
            {
                var complianceDecision = await EvaluateSignInComplianceGateAsync(
                    new SignInComplianceContext(authenticatedUserId, tenantAccessContext.TenantId, ipAddress, deviceFingerprint),
                    complianceGate,
                    cancellationToken).ConfigureAwait(false);

                if (complianceDecision.Outcome == SignInComplianceOutcome.Deny)
                {
                    await RecordComplianceAuditEventAsync(
                        ComplianceDeniedAuditAction,
                        authenticatedUserId,
                        tenantAccessContext.TenantId,
                        ipAddress,
                        userAgent,
                        complianceDecision.Reason,
                        complianceGate.Mode).ConfigureAwait(false);
                    logger.LogWarning(
                        "Sign-in denied by the compliance gate for user {UserId} with reason {Reason}",
                        authenticatedUserId, complianceDecision.Reason);
                    throw new AccessDeniedException("Sign-in denied by the compliance gate.");
                }

                if (complianceDecision.Outcome == SignInComplianceOutcome.Challenge)
                {
                    await RecordComplianceAuditEventAsync(
                        ComplianceChallengeAuditAction,
                        authenticatedUserId,
                        tenantAccessContext.TenantId,
                        ipAddress,
                        userAgent,
                        complianceDecision.Reason,
                        complianceGate.Mode).ConfigureAwait(false);
                    logger.LogInformation(
                        "Sign-in requires compliance step-up for user {UserId} with reason {Reason}",
                        authenticatedUserId, complianceDecision.Reason);

                    return new SignInResponse
                    {
                        Success = false,
                        Message = "Additional verification required",
                        RequiresStepUp = true,
                        StepUpToken = Guid.NewGuid().ToString("N"),
                        StepUpExpiresAt = SystemClock.UtcNow.AddMinutes(5),
                        UserId = authenticatedUserId,
                        Email = authenticatedUser?.Email ?? request.Email,
                        TenantId = tenantAccessContext.TenantId
                    };
                }
            }

            // Sign-in geo-fencing (issue #1087): after the active tenant is resolved, the
            // client IP's country is compared with the effective blocked set (platform-wide
            // list plus tenant additions). Block rejects the sign-in; RequireStepUp routes
            // the sign-in through the existing additional-verification flow.
            var geoFencing = geoFencingOptions?.Value ?? new GeoFencingOptions();
            if (geoFencing.Enabled && geoFencingService is not null)
            {
                var geoDecision = await geoFencingService
                    .EvaluateAsync(ipAddress, tenantAccessContext.TenantId, cancellationToken)
                    .ConfigureAwait(false);

                if (geoDecision.IsBlocked && geoFencing.Mode == GeoFencingEnforcementMode.Block)
                {
                    await RecordComplianceAuditEventAsync(
                        GeoFenceDeniedAuditAction,
                        authenticatedUserId,
                        tenantAccessContext.TenantId,
                        ipAddress,
                        userAgent,
                        geoDecision.CountryUnknown ? "GeoFenceUnknownCountry" : $"GeoFenceBlocked:{geoDecision.MatchedCountry}",
                        SignInComplianceGateMode.Enforce).ConfigureAwait(false);
                    logger.LogWarning(
                        "Sign-in denied by the geo-fencing policy for user {UserId}",
                        authenticatedUserId);
                    throw new AccessDeniedException("Sign-in denied by the geo-fencing policy.");
                }

                if (geoDecision.IsBlocked)
                {
                    requiresStepUp = true;
                    await RecordComplianceAuditEventAsync(
                        GeoFenceStepUpAuditAction,
                        authenticatedUserId,
                        tenantAccessContext.TenantId,
                        ipAddress,
                        userAgent,
                        geoDecision.CountryUnknown ? "GeoFenceUnknownCountry" : $"GeoFenceBlocked:{geoDecision.MatchedCountry}",
                        SignInComplianceGateMode.ChallengeOnly).ConfigureAwait(false);
                    logger.LogInformation(
                        "Sign-in requires geo-fencing step-up for user {UserId}",
                        authenticatedUserId);
                }
            }

            var preparation = await signInMfa.PrepareAsync(authenticatedUserId, authenticatedVersion, request.TenantId,
                deviceInfo, SignInFirstFactor.Password, requiresStepUp, cancellationToken).ConfigureAwait(false)
                ?? throw new InvalidOperationException("MFA credential preparation is unavailable.");
            cancellationToken.ThrowIfCancellationRequested();
            if (preparation.Outcome is { } outcome)
            {
                if (outcome.RequiresMfa || outcome.RequiresStepUp)
                {
                    outcome.RiskLevel = anomalyResult.RiskLevel;
                    outcome.RiskFactors = anomalyResult.DetectedAnomalies.ToList();
                }
                return outcome;
            }
            if (!preparation.MayIssueOrdinaryCredentials || requiresStepUp)
            {
                throw new InvalidOperationException("Required MFA cannot be skipped during credential issuance.");
            }
            var mfaCompliancePending = preparation.MfaCompliancePending;
            var tokenVersion = authenticatedVersion;

            var refreshTokenExpiryDays = RefreshTokenLifetimeResolver.ResolveExpirationDays(
                jwtOptions, configuration, request.RememberMe != false);
            var refreshTokenExpiresAt = SystemClock.UtcNow.AddDays(refreshTokenExpiryDays);
            var sessionId = Guid.NewGuid();
            var refreshToken = await jwtTokenService.GenerateRefreshTokenAsync(
                authenticatedUserId,
                deviceInfo,
                new DateTimeOffset(DateTime.SpecifyKind(SystemClock.UtcNow, DateTimeKind.Utc)),
                refreshTokenExpiresAt,
                cancellationToken).ConfigureAwait(false);
            string accessToken;
            if (mfaCompliancePending)
            {
                accessToken = await jwtTokenService.GenerateAccessTokenAsync(
                    authenticatedUserId,
                    authenticatedUser?.Email ?? request.Email,
                    tenantAccessContext.Roles.ToArray(),
                    tenantAccessContext.TenantId,
                    tokenVersion,
                    sessionId,
                    mfaCompliancePending: true,
                    cancellationToken).ConfigureAwait(false);
            }
            else
            {
                accessToken = await jwtTokenService.GenerateAccessTokenAsync(
                    authenticatedUserId,
                    authenticatedUser?.Email ?? request.Email,
                    tenantAccessContext.Roles.ToArray(),
                    tenantAccessContext.TenantId,
                    tokenVersion,
                    sessionId,
                    cancellationToken).ConfigureAwait(false);
            }
            var refreshTokenHash = refreshTokenHasher.HashToken(refreshToken);
            var session = await sessionManagementService.CreateSessionAsync(
                sessionId,
                authenticatedUserId,
                ipAddress ?? "unknown",
                userAgent ?? string.Empty,
                refreshTokenHash,
                refreshTokenExpiresAt,
                deviceInfo.Fingerprint,
                cancellationToken).ConfigureAwait(false);
            refreshTokenExpiresAt = AuthenticatedSessionDeadline.Require(
                session, authenticatedUserId, sessionId, refreshTokenHash, refreshTokenExpiresAt);

            if (anomalyResult.IsAnomalous || behavioralAnalysis is { MatchesTypicalBehavior: false })
            {
                await RecordRiskAuditEventAsync(
                    "Authentication.ThreatDetected",
                    authenticatedUserId,
                    request.TenantId,
                    ipAddress ?? "unknown",
                    userAgent,
                    null,
                    anomalyResult,
                    authenticationSucceeded: true,
                    behavioralAnalysis: behavioralAnalysis).ConfigureAwait(false);
            }

            // Confirmed signals on a successful sign-in: impossible travel, and brute force that
            // eventually succeeded (classic account-takeover pattern). Both must reach the owner.
            if (anomalyResult.DetectedAnomalies.Contains(SecurityAlertKinds.ImpossibleTravel, StringComparer.Ordinal))
            {
                await RecordSuspiciousLoginAlertAsync(
                    authenticatedUserId, request.TenantId, anomalyResult, SecurityAlertKinds.ImpossibleTravel, cancellationToken).ConfigureAwait(false);
            }

            if (anomalyResult.DetectedAnomalies.Contains(SecurityAlertKinds.BruteForceDetected, StringComparer.Ordinal))
            {
                await RecordSuspiciousLoginAlertAsync(
                    authenticatedUserId, request.TenantId, anomalyResult, SecurityAlertKinds.BruteForceDetected, cancellationToken).ConfigureAwait(false);
            }

            // Record successful login attempt
            await authAttemptService.RecordSuccessfulAttemptAsync(request.Email, authenticatedUserId, ipAddress ?? "unknown", userAgent, stopwatch.Elapsed).ConfigureAwait(false);

            // In-process sign-in telemetry (issue #1199): fired at the single point where the
            // local password sign-in is finalized — ordinary credentials issued, session persisted.
            await AuthenticationEventDispatch.PublishAsync(
                eventPublisher,
                new UserSignedInEvent(authenticatedUserId, authenticatedUser?.Email ?? request.Email, "Password", ipAddress, userAgent, SystemClock.UtcNow),
                logger,
                cancellationToken).ConfigureAwait(false);

            var accessTokenExpirationMinutes = jwtOptions?.Value.AccessTokenExpirationMinutes
                                               ?? int.Parse(configuration["Jwt:AccessTokenExpirationMinutes"] ?? "60", CultureInfo.InvariantCulture);

            return new SignInResponse
            {
                Success = true,
                Message = "Sign-in successful",
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                ExpiresAt = refreshTokenExpiresAt,
                ExpiresIn = accessTokenExpirationMinutes * 60,
                AccessTokenExpiresAt = SystemClock.UtcNow.AddMinutes(accessTokenExpirationMinutes),
                RefreshTokenExpiresAt = refreshTokenExpiresAt,
                UserId = authenticatedUserId,
                Email = authenticatedUser?.Email ?? request.Email,
                SessionId = sessionId,
                TenantId = tenantAccessContext.TenantId,
                AvailableTenants = tenantAccessContext.AvailableTenants,
                MfaCompliancePending = mfaCompliancePending
            };
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (SecurityException)
        {
            throw;
        }
        catch (UnauthorizedAccessException)
        {
            throw;
        }
        // Controllers preserve the maintenance refusal as a 503 with Retry-After.
        catch (Exception ex) when (ex is not TenantMaintenanceException)
        {
            logger.LogError("Unexpected error during authentication for user {UserId}: {ErrorType}", userId, ex.GetType().FullName);
            cancellationToken.ThrowIfCancellationRequested();
            try
            {
                await authAttemptService.RecordFailedAttemptAsync(request.Email, userId, ipAddress, userAgent, "SystemError", stopwatch.Elapsed).ConfigureAwait(false);
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception exception)
            {
                logger.LogError("Could not record failed authentication attempt after a system error: {ErrorType}", exception.GetType().FullName);
            }
            await AuthenticationEventDispatch.PublishAsync(
                eventPublisher,
                new AuthenticationFailedEvent(request.Email, "SystemError", ipAddress, userAgent, SystemClock.UtcNow),
                logger,
                cancellationToken).ConfigureAwait(false);
            await CompleteTimingOnceAsync().ConfigureAwait(false);

            throw new UnauthorizedAccessException(enumerationProtection.GetGenericErrorMessage("login"));
        }
    }

    /// <summary>
    ///     Progressive delay on failed password sign-in attempts (issue #1084). Waits
    ///     <c>base * 2^(failures - 1)</c> seconds (capped at the configured maximum;
    ///     default schedule 1s, 2s, 4s, 8s) before credential verification when the
    ///     account identifier has recent failed attempts. Fail-open: repository or
    ///     configuration problems skip the delay rather than blocking sign-in.
    /// </summary>
    private async Task ApplyProgressiveDelayAsync(string email, CancellationToken cancellationToken)
    {
        if (attemptRepository is null ||
            authenticationSecurityOptions is not { EnableProgressiveDelay: true } securityOptions ||
            securityOptions.ProgressiveDelayBaseSeconds <= 0)
        {
            return;
        }

        int recentFailures;
        try
        {
            recentFailures = await attemptRepository.CountRecentFailedAttemptsAsync(
                email.ToLowerInvariant(),
                SystemClock.UtcNow.Subtract(ProgressiveDelayWindow),
                cancellationToken).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception exception)
        {
            // The backoff is a defense-in-depth throttle: never let its counter fail a sign-in.
            logger.LogError("Could not count recent sign-in failures for the progressive delay: {ErrorType}",
                exception.GetType().FullName);
            return;
        }

        var delay = ComputeProgressiveDelay(recentFailures, securityOptions);
        if (delay <= TimeSpan.Zero)
        {
            return;
        }

        logger.LogInformation(
            "Applying progressive sign-in delay of {DelaySeconds:F0}s before credential verification ({RecentFailures} recent failed attempts)",
            delay.TotalSeconds, recentFailures);
        await Task.Delay(delay, cancellationToken).ConfigureAwait(false);
    }

    /// <summary>
    ///     Exponential backoff schedule for the progressive sign-in delay (issue #1084):
    ///     1 failure waits the base, each further failure doubles it, saturating at the
    ///     configured maximum (defaults produce 1s, 2s, 4s, 8s, 8s, ...).
    /// </summary>
    internal static TimeSpan ComputeProgressiveDelay(int recentFailures, AuthenticationSecurityOptions options)
    {
        if (recentFailures <= 0 || options.ProgressiveDelayBaseSeconds <= 0)
        {
            return TimeSpan.Zero;
        }

        // 2^30 seconds would overflow int math; any count beyond that saturates anyway.
        var exponent = Math.Min(recentFailures - 1, 30);
        var seconds = options.ProgressiveDelayBaseSeconds * Math.Pow(2, exponent);
        var cappedSeconds = Math.Min(seconds, options.ProgressiveDelayMaxSeconds);
        return TimeSpan.FromSeconds(cappedSeconds);
    }

    private async Task CompleteAuthenticationTimingAsync(AuthenticationTimingOrigin origin, bool credentialWorkCompleted,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        if (enumerationProtection is IAuthenticationTimingProtection monotonicProtection)
        {
            await monotonicProtection.CompleteAuthenticationTimingAsync(origin, credentialWorkCompleted, cancellationToken).ConfigureAwait(false);
        }
        else
        {
            // Preserve an existing custom provider's interface. Its UTC-only timing capability is not certified
            // as monotonic; opaque password providers are conservatively given dummy-work compensation.
            await enumerationProtection.AddTimingProtectionDelayAsync(credentialWorkCompleted, origin.StartedAtUtc)
                .WaitAsync(cancellationToken).ConfigureAwait(false);
        }
        cancellationToken.ThrowIfCancellationRequested();
    }

    private AuthenticationAttemptContext CreateAttemptContext(
        string identifier,
        Guid? userId,
        string ipAddress,
        string? userAgent,
        Guid? tenantId,
        string? deviceFingerprint,
        string? passwordSha256Hex = null) => new()
    {
        UserId = userId,
        Identifier = identifier.ToLowerInvariant(),
        AuthenticationMethod = "Password",
        IpAddress = ipAddress,
        UserAgent = userAgent ?? "Unknown",
        DeviceFingerprint = deviceFingerprint,
        PasswordSha256Hex = passwordSha256Hex,
        TenantId = tenantId,
        AttemptedAt = SystemClock.UtcNow
    };

    private static string? ComputePasswordSha256Hex(string? password)
        => string.IsNullOrEmpty(password)
            ? null
            : Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(password)));

    private async Task<AuthenticationAnomalyResult?> AnalyzeAttemptForAuditAsync(AuthenticationAttemptContext attemptContext)
    {
        try
        {
            return await anomalyDetectionService.AnalyzeLoginAttemptAsync(attemptContext).ConfigureAwait(false);
        }
        catch (Exception exception)
        {
            logger.LogError("Could not analyze failed authentication attempt for user {UserId}: {ErrorType}", attemptContext.UserId, exception.GetType().FullName);
            return null;
        }
    }

    private async Task<BehavioralAnalysisResult?> AnalyzeBehavioralPatternsForAuditAsync(
        Guid userId,
        AuthenticationAttemptContext attemptContext)
    {
        try
        {
            return await anomalyDetectionService.AnalyzeBehavioralPatternsAsync(userId, attemptContext).ConfigureAwait(false);
        }
        catch (Exception exception)
        {
            logger.LogError("Could not analyze authentication behavior for user {UserId}: {ErrorType}", userId, exception.GetType().FullName);
            return null;
        }
    }

    /// <summary>
    ///     Forwards a confirmed suspicious-login signal to the (optional) alert publisher, which
    ///     records a redacted durable event consumed host-side to queue the owner notification.
    ///     Absent publisher (hosts without the durable transport) degrades to a no-op.
    /// </summary>
    private async Task RecordSuspiciousLoginAlertAsync(
        Guid? userId,
        Guid? tenantId,
        AuthenticationAnomalyResult analysis,
        string alertKind,
        CancellationToken cancellationToken)
    {
        if (suspiciousLoginAlerts is null || userId is not { } alertUserId)
        {
            return;
        }

        await suspiciousLoginAlerts.RecordAsync(
            alertUserId, tenantId, alertKind, analysis.RiskLevel, analysis.RiskScore, cancellationToken).ConfigureAwait(false);
    }

    private async Task RecordRiskAuditEventAsync(
        string actionType,
        Guid? userId,
        Guid? tenantId,
        string ipAddress,
        string? userAgent,
        string? errorMessage,
        AuthenticationAnomalyResult? analysis,
        bool authenticationSucceeded = false,
        BehavioralAnalysisResult? behavioralAnalysis = null)
    {
        if (analysis is null && behavioralAnalysis is null)
        {
            return;
        }

        var riskScore = Math.Max(analysis?.RiskScore ?? 0, behavioralAnalysis?.RiskScore ?? 0);
        var riskLevel = (RiskLevel)Math.Max((int)(analysis?.RiskLevel ?? RiskLevel.Low), (int)(behavioralAnalysis?.RiskLevel ?? RiskLevel.Low));
        var riskFactors = (analysis?.DetectedAnomalies ?? [])
            .Concat(behavioralAnalysis?.DetectedAnomalies ?? [])
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        try
        {
            await anomalyDetectionService.RecordSuspiciousActivityAsync(new SuspiciousActivity
            {
                UserId = userId,
                ActivityType = actionType,
                Description = "Authentication risk analysis detected an unusual sign-in pattern.",
                IpAddress = ipAddress,
                UserAgent = userAgent,
                RiskScore = riskScore,
                RiskLevel = riskLevel,
                DetectedAt = SystemClock.UtcNow,
                ActionsTaken = actionType == "Authentication.StepUpRequired" ? ["StepUpRequired"] : [],
                Metadata = new Dictionary<string, string>
                {
                    ["authenticationMethod"] = "Password",
                    ["correlationId"] = httpContextAccessor.HttpContext?.TraceIdentifier ?? string.Empty,
                    ["riskFactors"] = string.Join(",", riskFactors)
                }
            }).ConfigureAwait(false);
        }
        catch (Exception exception)
        {
            logger.LogError("Could not forward authentication threat event {ActionType} to SIEM: {ErrorType}", actionType, exception.GetType().FullName);
        }

        if (auditEventSink is null)
        {
            return;
        }

        try
        {
            await auditEventSink.RecordAsync(new AuthenticationAuditEvent(
                actionType,
                userId,
                authenticationSucceeded,
                "Password",
                ipAddress,
                userAgent,
                TenantId: tenantId,
                ErrorMessage: errorMessage,
                AssessedRiskLevel: riskLevel,
                Metadata: new
                {
                    RiskScore = riskScore,
                    RiskLevel = riskLevel.ToString(),
                    RiskFactors = riskFactors,
                    BehavioralAnalysis = behavioralAnalysis is null ? null : new
                    {
                        behavioralAnalysis.RiskScore,
                        RiskLevel = behavioralAnalysis.RiskLevel.ToString(),
                        behavioralAnalysis.Confidence,
                        behavioralAnalysis.MatchesTypicalBehavior,
                        Deviations = behavioralAnalysis.DetectedAnomalies
                    },
                    CorrelationId = httpContextAccessor.HttpContext?.TraceIdentifier
                }),
                CancellationToken.None).ConfigureAwait(false);
        }
        catch (Exception exception)
        {
            logger.LogError("Could not record authentication risk event {ActionType}: {ErrorType}", actionType, exception.GetType().FullName);
        }
    }

    public async Task<SignInResponse> LocalSignUpAsync(LocalSignUpRequest request, CancellationToken cancellationToken = default)
    {
        var timingOrigin = AuthenticationTimingOrigin.Start(timeProvider);
        cancellationToken.ThrowIfCancellationRequested();
        var stopwatch = Stopwatch.StartNew();
        var httpContext = httpContextAccessor.HttpContext;
        var ipAddress = authAttemptService.GetClientIpAddress(httpContext);
        var userAgent = httpContext?.Request.Headers.UserAgent.ToString();

        try
        {
            var username = UsernameSlug.Normalize(request.Username);
            if (request.Username is not { Length: >= 3 and <= 50 } || username is not { Length: >= 3 and <= 50 })
            {
                throw new RequestValidationException(
                    [new ValidationError("Username", "Username must produce a handle of 3 to 50 characters.")]);
            }

            var passwordValidation = passwordHasher.ValidatePasswordStrength(request.Password);
            if (!passwordValidation.IsValid)
            {
                throw new RequestValidationException(
                    passwordValidation.ValidationFailures.Select(failure => new ValidationError("Password", failure)));
            }

            // Check for existing user
            var normalizedEmail = request.Email.ToLowerInvariant();
            var emailExists = await userRepository.ExistsByEmailAsync(normalizedEmail, cancellationToken).ConfigureAwait(false);

            if (emailExists)
            {
                await CompleteAuthenticationTimingAsync(timingOrigin, false, cancellationToken).ConfigureAwait(false);
                logger.LogWarning("Sign-up attempted for an existing account");

                // Issue #1197: typed conflict (409 via the exception-handling middleware)
                // instead of an InvalidOperationException that fell into the 500 bucket.
                throw new UserAlreadyExistsException(normalizedEmail);
            }

            // Hashing costs hundreds of milliseconds; the pipeline computes it before the transaction opens.
            var passwordHash = request.PreparedPasswordHash ?? passwordHasher.HashPassword(request.Password);

            // Create new user using the unified User entity
            var newUser = User.CreateWithPassword(
                normalizedEmail,
                request.Username ?? request.Email.Split('@')[0],
                passwordHash,
                username);
            newUser.AddIntegrationEvent(new UserCreatedEvent(newUser.Id)
            {
                TenantId = request.TenantId ?? DurableIntegrationEventTenants.Platform,
                ActorId = newUser.Id,
                AggregateType = nameof(User),
                AggregateId = newUser.Id.ToString(),
                CorrelationId = Guid.NewGuid(),
                OccurredAt = DateTime.UtcNow
            });

            // Save to database. The pre-check above is advisory only: two concurrent
            // sign-ups with the same email (or username) race through it and the loser
            // is rejected by the DB unique indexes as a DbUpdateException (issue #1197
            // TOCTOU). Re-check the constraints and surface a typed 409 conflict
            // instead of a raw 500, mirroring the external-login link path.
            try
            {
                await userRepository.AddAsync(newUser, cancellationToken).ConfigureAwait(false);
                await userRepository.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (DbUpdateException ex)
            {
                await CompleteAuthenticationTimingAsync(timingOrigin, false, cancellationToken).ConfigureAwait(false);
                logger.LogWarning("Sign-up insert lost a uniqueness race: {ErrorType}", ex.GetType().FullName);

                if (await userRepository.ExistsByEmailAsync(normalizedEmail, cancellationToken).ConfigureAwait(false))
                {
                    throw new UserAlreadyExistsException($"User with email {normalizedEmail} already exists.", ex);
                }

                if (await userRepository.ExistsByUsernameAsync(username, cancellationToken).ConfigureAwait(false))
                {
                    throw new UserAlreadyExistsException("Username already exists.", ex);
                }

                throw;
            }

            var userId = newUser.Id;

            logger.LogInformation("Created new user with ID: {UserId}", userId);

            await DefaultTenantMembershipProvisioner.EnsureAsync(sender, userId, cancellationToken).ConfigureAwait(false);

            // Create device info for refresh token
            var deviceInfo = new DeviceInfo { Fingerprint = Guid.NewGuid().ToString(), IpAddress = ipAddress, UserAgent = userAgent, DeviceName = "Test Device", DeviceType = "Web" };

            var tenantAccessContext = await ResolveTenantAccessContextAsync(userId, request.TenantId, cancellationToken).ConfigureAwait(false);

            // Remember-me defaults on: the sign-up request does not carry the flag, so a
            // freshly registered session is persistent unless the caller opts out at the
            // next sign-in.
            var refreshTokenExpiryDays = RefreshTokenLifetimeResolver.ResolveExpirationDays(
                jwtOptions, configuration, persistent: true);
            var refreshTokenExpiresAt = SystemClock.UtcNow.AddDays(refreshTokenExpiryDays);
            var sessionId = Guid.NewGuid();
            var refreshToken = await jwtTokenService.GenerateRefreshTokenAsync(
                userId,
                deviceInfo,
                new DateTimeOffset(DateTime.SpecifyKind(SystemClock.UtcNow, DateTimeKind.Utc)),
                refreshTokenExpiresAt,
                cancellationToken).ConfigureAwait(false);
            var accessToken = await jwtTokenService.GenerateAccessTokenAsync(
                userId,
                newUser.Email,
                tenantAccessContext.Roles.ToArray(),
                tenantAccessContext.TenantId,
                newUser.TokenVersion,
                sessionId,
                cancellationToken).ConfigureAwait(false);
            var refreshTokenHash = refreshTokenHasher.HashToken(refreshToken);
            var session = await sessionManagementService.CreateSessionAsync(
                sessionId,
                userId,
                ipAddress ?? "unknown",
                userAgent ?? string.Empty,
                refreshTokenHash,
                refreshTokenExpiresAt,
                deviceInfo.Fingerprint,
                cancellationToken).ConfigureAwait(false);
            refreshTokenExpiresAt = AuthenticatedSessionDeadline.Require(
                session, userId, sessionId, refreshTokenHash, refreshTokenExpiresAt);

            // Record successful registration
            await authAttemptService.RecordSuccessfulAttemptAsync(request.Email, userId, ipAddress ?? "unknown", userAgent, stopwatch.Elapsed, "Registration").ConfigureAwait(false);
            logger.LogInformation("User {UserId} successfully signed up", userId);

            var accessTokenExpirationMinutes = jwtOptions?.Value.AccessTokenExpirationMinutes
                                               ?? int.Parse(configuration["Jwt:AccessTokenExpirationMinutes"] ?? "60", CultureInfo.InvariantCulture);

            return new SignInResponse
            {
                Success = true,
                Message = "Sign-up successful",
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                ExpiresAt = refreshTokenExpiresAt,
                ExpiresIn = accessTokenExpirationMinutes * 60,
                AccessTokenExpiresAt = SystemClock.UtcNow.AddMinutes(accessTokenExpirationMinutes),
                RefreshTokenExpiresAt = refreshTokenExpiresAt,
                UserId = userId,
                Email = newUser.Email,
                SessionId = sessionId,
                TenantId = tenantAccessContext.TenantId,
                AvailableTenants = tenantAccessContext.AvailableTenants
            };
        }
        catch (Exception ex)
        {
            logger.LogError("Error during user registration: {ErrorType}", ex.GetType().FullName);

            throw;
        }
    }

    public async Task<SignInResponse> RefreshTokenAsync(RefreshTokenRequest request, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        RefreshTokenLifecycleMetrics.RecordAttempt(RefreshTokenLifecycleOperation.Rotated);
        if (string.IsNullOrWhiteSpace(request.RefreshToken))
        {
            logger.LogWarning("Refresh token request rejected because the token was missing.");
            await RecordRefreshRejectionAsync(null, RefreshTokenLifecycleReason.Missing, cancellationToken).ConfigureAwait(false);

            throw new UnauthorizedAccessException("Invalid refresh token");
        }

        var httpContext = httpContextAccessor.HttpContext;
        var ipAddress = authAttemptService.GetClientIpAddress(httpContext);
        var userAgent = httpContext?.Request.Headers.UserAgent.ToString();

        // Hash the incoming token to match against stored hash
        var hashedToken = refreshTokenHasher.HashToken(request.RefreshToken);
        var storedToken = await refreshTokenRepository.GetByTokenAsync(hashedToken, cancellationToken).ConfigureAwait(false);
        var now = SystemClock.UtcNow;

        if (storedToken == null)
        {
            await RecordRefreshRejectionAsync(null, RefreshTokenLifecycleReason.Unknown, cancellationToken).ConfigureAwait(false);
            logger.LogWarning(
                "Invalid refresh token attempt from {IpAddress}. TokenFound: {TokenFound}, IsActive: {IsActive}, ExpiresAt: {ExpiresAt}",
                ipAddress,
                storedToken != null,
                storedToken?.IsActive,
                storedToken?.ExpiresAt
            );

            throw new UnauthorizedAccessException("Invalid refresh token");
        }

        if (storedToken.IsRevoked || storedToken.ReplacedByToken != null)
        {
            logger.LogWarning(
                "Rejected refresh token replay from {IpAddress}. RevokedAt: {RevokedAt}, RevokedByIp: {RevokedByIp}",
                ipAddress,
                storedToken.RevokedAt,
                storedToken.RevokedByIp
            );

            await InvalidateSessionsAfterRefreshReplayAsync(storedToken, ipAddress, cancellationToken)
                .ConfigureAwait(false);
            await RecordRefreshMutationAsync(new RefreshTokenLifecycleEvent(RefreshTokenLifecycleOperation.ReplayContained,
                storedToken.UserId, storedToken.Id, storedToken.SessionId, Reason: RefreshTokenLifecycleReason.Revoked), cancellationToken).ConfigureAwait(false);

            // A thrown denial would roll back the containment in the command transaction.
            return new RefreshTokenContainmentDenial();
        }

        if (storedToken.ExpiresAt <= now)
        {
            await RecordRefreshRejectionAsync(storedToken, RefreshTokenLifecycleReason.Expired, cancellationToken).ConfigureAwait(false);
            logger.LogWarning(
                "Invalid expired refresh token attempt from {IpAddress} for user {UserId}",
                ipAddress,
                storedToken.UserId);

            throw new UnauthorizedAccessException("Invalid refresh token");
        }

        var userId = storedToken.UserId;
        var user = await userRepository.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
        if (user is null || user.IsDeleted || !user.ValidateForAuthentication(user.TokenVersion).IsSuccess)
        {
            await RecordRefreshRejectionAsync(storedToken, RefreshTokenLifecycleReason.UserUnavailable, cancellationToken).ConfigureAwait(false);
            logger.LogWarning("Rejected refresh token for an unavailable user {UserId}", userId);
            throw new UnauthorizedAccessException("Invalid refresh token");
        }

        var tokenVersion = user.TokenVersion;
        await DefaultTenantMembershipProvisioner.EnsureAsync(sender, userId, cancellationToken).ConfigureAwait(false);
        var tenantAccessContext = await ResolveTenantAccessContextAsync(userId, request.TenantId, cancellationToken).ConfigureAwait(false);
        var userEmail = user.Email;
        try { RequireActiveTenantAccess(tenantAccessContext); }
        catch (AccessDeniedException)
        {
            await RecordRefreshRejectionAsync(storedToken, RefreshTokenLifecycleReason.TenantDenied, cancellationToken).ConfigureAwait(false);
            throw;
        }

        // Create device info for refresh token
        var deviceInfo = new DeviceInfo { Fingerprint = Guid.NewGuid().ToString(), IpAddress = ipAddress, UserAgent = userAgent, DeviceName = "Test Device", DeviceType = "Web" };
        var authenticatedAt = new DateTimeOffset(
            DateTime.SpecifyKind(
                storedToken.CreatedAt > DateTime.UnixEpoch ? storedToken.CreatedAt : now,
                DateTimeKind.Utc));

        var existingSession = await sessionManagementService.GetSessionByRefreshTokenAsync(hashedToken, cancellationToken).ConfigureAwait(false);
        var sessionId = existingSession?.Id ?? Guid.NewGuid();
        var mfaSession = await signInMfa.ReadSessionProofAsync(userId, tokenVersion,
            tenantAccessContext.TenantId ?? throw new AuthenticationRequiredException("No authorized tenant is available."),
            sessionId, authenticatedAt, cancellationToken).ConfigureAwait(false);
        var mfaProof = mfaSession?.Proof;
        cancellationToken.ThrowIfCancellationRequested();
        // Rotation classifies the session by its originating policy instead of replaying
        // the stored row's raw span: rotation preserves the originating CreatedAt while
        // advancing ExpiresAt, so the span compounds elapsed time and drifts past every
        // configured deadline (the 2026-10-10 regression minted ~8-hour replacements from
        // short-lived seeded rows). Renewal always lands on a configured lifetime: a
        // persistent ("remember me") session keeps the persistent lifetime instead of
        // collapsing onto the standard one, and every other row — including legacy or
        // malformed rows — renews at the configured standard lifetime.
        // The raw stored CreatedAt is passed through so the resolver's malformed/legacy-row
        // fallback (rows without a creation instant) engages instead of deriving a bogus
        // duration from a sanitized clock value.
        var refreshTokenExpiresAt = now.AddDays(RefreshTokenLifetimeResolver.ResolveRenewalDays(
            jwtOptions,
            configuration,
            DateTime.SpecifyKind(storedToken.CreatedAt, DateTimeKind.Utc),
            DateTime.SpecifyKind(storedToken.ExpiresAt, DateTimeKind.Utc)));
        var newRefreshToken = await jwtTokenService.GenerateRefreshTokenAsync(
            userId, deviceInfo, authenticatedAt, refreshTokenExpiresAt, cancellationToken).ConfigureAwait(false);
        var slidingExpiration = jwtOptions?.Value.RefreshTokenSlidingExpiration
                                ?? bool.Parse(configuration["Jwt:RefreshTokenSlidingExpiration"] ?? bool.TrueString);
        // Non-sliding rotation preserves the predecessor's deadline — except in the final
        // week: a client actively refreshing that close to expiration is clearly still
        // using the session, so the replacement gets the full configured lifetime instead
        // of dying with the predecessor.
        if (!slidingExpiration
            && refreshTokenExpiresAt > storedToken.ExpiresAt
            && !RefreshTokenLifetimeResolver.IsWithinRenewalWindow(storedToken.ExpiresAt, now))
        {
            refreshTokenExpiresAt = storedToken.ExpiresAt;
        }
        var replacementTokenHash = refreshTokenHasher.HashToken(newRefreshToken);
        string accessToken;
        if (mfaProof is not null)
        {
            accessToken = await jwtTokenService.GenerateMfaAccessTokenAsync(userId, userEmail, tenantAccessContext.Roles.ToArray(),
                tenantAccessContext.TenantId, tokenVersion, authenticatedAt, sessionId, mfaProof, cancellationToken).ConfigureAwait(false);
        }
        else if (mfaSession is { MfaCompliancePending: true })
        {
            accessToken = await jwtTokenService.GenerateAccessTokenAsync(
                userId,
                userEmail,
                tenantAccessContext.Roles.ToArray(),
                tenantAccessContext.TenantId,
                tokenVersion,
                authenticatedAt,
                sessionId,
                mfaCompliancePending: true,
                cancellationToken).ConfigureAwait(false);
        }
        else
        {
            accessToken = await jwtTokenService.GenerateAccessTokenAsync(
                userId,
                userEmail,
                tenantAccessContext.Roles.ToArray(),
                tenantAccessContext.TenantId,
                tokenVersion,
                authenticatedAt,
                sessionId,
                cancellationToken).ConfigureAwait(false);
        }

        if (existingSession == null)
        {
            await sessionManagementService.CreateSessionAsync(
                sessionId,
                userId,
                ipAddress ?? "unknown",
                userAgent ?? string.Empty,
                replacementTokenHash,
                refreshTokenExpiresAt,
                deviceInfo.Fingerprint,
                cancellationToken).ConfigureAwait(false);
        }
        else if (!await sessionManagementService.RefreshSessionAsync(
                     sessionId,
                     replacementTokenHash,
                     refreshTokenExpiresAt,
                     ipAddress,
                     userAgent,
                     cancellationToken).ConfigureAwait(false))
        {
            logger.LogWarning("Refresh token session {SessionId} was no longer active for user {UserId}; invalidating sessions", sessionId, userId);
            await InvalidateSessionsAfterRefreshReplayAsync(storedToken, ipAddress, cancellationToken).ConfigureAwait(false);
            await RecordRefreshMutationAsync(new RefreshTokenLifecycleEvent(RefreshTokenLifecycleOperation.ReplayContained,
                userId, storedToken.Id, sessionId, tenantAccessContext.TenantId, Reason: RefreshTokenLifecycleReason.SessionInactive), cancellationToken).ConfigureAwait(false);
            return new RefreshTokenContainmentDenial();
        }

        var rotationClaimed = await refreshTokenRepository.TryRevokeForRotationAsync(
            storedToken.Id,
            hashedToken,
            replacementTokenHash,
            now,
            ipAddress,
            cancellationToken).ConfigureAwait(false);

        if (!rotationClaimed)
        {
            logger.LogWarning("Refresh token rotation lost a concurrent claim for user {UserId}; invalidating sessions", userId);
            await InvalidateSessionsAfterRefreshReplayAsync(storedToken, ipAddress, cancellationToken).ConfigureAwait(false);
            await RecordRefreshMutationAsync(new RefreshTokenLifecycleEvent(RefreshTokenLifecycleOperation.ReplayContained,
                userId, storedToken.Id, sessionId, tenantAccessContext.TenantId, Reason: RefreshTokenLifecycleReason.ConcurrentRotation), cancellationToken).ConfigureAwait(false);
            return new RefreshTokenContainmentDenial();
        }

        await tokenLineageRepository.RecordRotationAsync(userId, storedToken.Id, replacementTokenHash, sessionId, cancellationToken)
            .ConfigureAwait(false);
        var refreshedSession = await sessionManagementService.GetSessionAsync(sessionId, cancellationToken).ConfigureAwait(false);
        refreshTokenExpiresAt = AuthenticatedSessionDeadline.Require(
            refreshedSession, userId, sessionId, replacementTokenHash, refreshTokenExpiresAt);
        await RecordRefreshMutationAsync(new RefreshTokenLifecycleEvent(RefreshTokenLifecycleOperation.Rotated,
            userId, storedToken.Id, sessionId, tenantAccessContext.TenantId, storedToken.ParentTokenId), cancellationToken).ConfigureAwait(false);

        logger.LogInformation("Refresh token rotated for user {UserId}", userId);

        // In-process rotation telemetry (issue #1199): the presented token was consumed and
        // replaced, i.e. it was used. Replay and rotation-loss denials return above without
        // reaching this point, so the event only fires for a claimed rotation.
        await AuthenticationEventDispatch.PublishAsync(
            eventPublisher,
            new RefreshTokenUsedEvent(storedToken.Id.ToString(), userId, now),
            logger,
            cancellationToken).ConfigureAwait(false);

        var accessTokenExpirationMinutes = jwtOptions?.Value.AccessTokenExpirationMinutes
                                          ?? int.Parse(configuration["Jwt:AccessTokenExpirationMinutes"] ?? "60", CultureInfo.InvariantCulture);

        return new SignInResponse
        {
            Success = true,
            Message = "Token refreshed successfully",
            AccessToken = accessToken,
            RefreshToken = newRefreshToken,
            ExpiresAt = refreshTokenExpiresAt,
            ExpiresIn = accessTokenExpirationMinutes * 60,
            AccessTokenExpiresAt = SystemClock.UtcNow.AddMinutes(accessTokenExpirationMinutes),
            RefreshTokenExpiresAt = refreshTokenExpiresAt,
            UserId = userId,
            Email = userEmail,
            SessionId = sessionId,
            TenantId = tenantAccessContext.TenantId,
            AvailableTenants = tenantAccessContext.AvailableTenants,
            MfaCompliancePending = mfaSession is { MfaCompliancePending: true }
        };
    }

    private async Task InvalidateSessionsAfterRefreshReplayAsync(
        RefreshToken token,
        string? ipAddress,
        CancellationToken cancellationToken)
    {
        var userId = token.UserId;
        var scope = jwtOptions?.Value.RefreshTokenReplayContainmentScope ?? JwtOptionsResolver.ResolveReplayScope(configuration);
        if (scope == RefreshTokenReplayScope.Family)
        {
            var familySessionId = await tokenLineageRepository.RevokeFamilyAsync(userId, token.Id, ipAddress, cancellationToken)
                .ConfigureAwait(false);
            if (familySessionId.HasValue)
            {
                // The session termination also writes the family's in-flight access-token JTI
                // to the deny-list (issue #1179), so containment kills the paired access token
                // immediately instead of at its natural expiry.
                await sessionManagementService.TerminateSessionAsync(familySessionId.Value, SessionTerminationReason.SecurityViolation, cancellationToken)
                    .ConfigureAwait(false);
                await AuthenticationEventDispatch.PublishAsync(
                    eventPublisher,
                    new RefreshTokenRevokedEvent(token.Id.ToString(), userId, "ReplayContained", SystemClock.UtcNow),
                    logger,
                    cancellationToken).ConfigureAwait(false);
                return;
            }
        }
        else if (scope != RefreshTokenReplayScope.Account)
        {
            throw new InvalidOperationException("JWT RefreshTokenReplayContainmentScope must be Family or Account");
        }
        await refreshTokenRepository.RevokeAllForUserAsync(userId, ipAddress, cancellationToken)
            .ConfigureAwait(false);
        await sessionManagementService.TerminateAllUserSessionsAsync(
            userId,
            SessionTerminationReason.SecurityViolation,
            cancellationToken: cancellationToken).ConfigureAwait(false);

        // In-process revocation telemetry (issue #1199): replay containment revokes the
        // compromised token's lineage (family or account scope, per configuration).
        await AuthenticationEventDispatch.PublishAsync(
            eventPublisher,
            new RefreshTokenRevokedEvent(token.Id.ToString(), userId, "ReplayContained", SystemClock.UtcNow),
            logger,
            cancellationToken).ConfigureAwait(false);

        var compromisedUser = await userRepository.GetByIdAsync(userId, cancellationToken).ConfigureAwait(false);
        if (compromisedUser is null)
        {
            return;
        }

        compromisedUser.IncrementTokenVersion();
        await userRepository.UpdateAsync(compromisedUser, cancellationToken).ConfigureAwait(false);
        await userRepository.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private static TenantAccessContext RequireActiveTenantAccess(TenantAccessContext tenantAccessContext)
    {
        if (tenantAccessContext.TenantId.HasValue)
        {
            return tenantAccessContext;
        }

        throw new AccessDeniedException("Authenticated user has no active tenant membership.");
    }

    /// <summary>
    ///     Tenant maintenance gate (issue #1134), evaluated after tenant resolution with the
    ///     first factor already verified — a closed tenant never reveals whether an account
    ///     exists. Non-admin sign-ins are refused with <see cref="TenantMaintenanceException"/>
    ///     (mapped by the controllers to 503 + Retry-After); tenant Owner/Admin members and
    ///     platform SystemAdmins pass. The resolved roles are already scoped to the selected
    ///     tenant (<see cref="TenantAccessContextResolver"/>), so an Admin role on a different
    ///     tenant grants no bypass here. Without a configured maintenance store the gate is inert.
    /// </summary>
    private async Task EnforceTenantMaintenanceAsync(
        TenantAccessContext tenantAccessContext,
        string email,
        Guid userId,
        string? ipAddress,
        string? userAgent,
        Stopwatch stopwatch,
        CancellationToken cancellationToken)
    {
        if (tenantMaintenanceState is null || tenantAccessContext.TenantId is not { } tenantId)
        {
            return;
        }

        TenantMaintenanceState? maintenance;
        try
        {
            maintenance = await tenantMaintenanceState.FindAsync(tenantId, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception exception)
        {
            // Fail open (mirrors the IP-blocklist posture): the maintenance gate protects a
            // tenant from new sessions during a window — an unavailable state store must
            // never turn into a platform-wide sign-in outage.
            logger.LogError(exception, "Tenant maintenance lookup failed for tenant {TenantId}: {ErrorType}",
                tenantId, exception.GetType().FullName);
            return;
        }

        if (maintenance is null)
        {
            return;
        }

        if (tenantAccessContext.Roles.Any(role =>
                TenantMaintenanceBypassRoles.BypassRoles.Contains(role, StringComparer.OrdinalIgnoreCase)))
        {
            logger.LogInformation(
                "Sign-in for user {UserId} allowed during maintenance on tenant {TenantId}: administrator bypass",
                userId, tenantId);
            return;
        }

        try
        {
            await authAttemptService.RecordFailedAttemptAsync(
                email, userId, ipAddress ?? "unknown", userAgent, "TenantMaintenance", stopwatch.Elapsed).ConfigureAwait(false);
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "Could not record tenant-maintenance attempt for user {UserId}: {ErrorType}",
                userId, exception.GetType().FullName);
        }

        logger.LogInformation(
            "Sign-in refused for user {UserId}: tenant {TenantId} is in maintenance",
            userId, tenantId);

        var retryAfterSeconds = maintenance.ResumesAt is { } resumesAt && resumesAt > SystemClock.UtcNow
            ? Convert.ToInt32(Math.Ceiling((resumesAt - SystemClock.UtcNow).TotalSeconds))
            : (int?)null;
        throw new TenantMaintenanceException(tenantId, retryAfterSeconds);
    }

    private static class TenantMaintenanceBypassRoles
    {
        /// <summary>
        ///     Tenant Owner/Admin (may always enter their own tenant during maintenance) plus the
        ///     platform-global SystemAdmin role trusted from the default tenant.
        /// </summary>
        public static readonly string[] BypassRoles = ["Owner", "Admin", "SystemAdmin"];
    }

    /// <summary>
    ///     Evaluates the sign-in compliance policy for an authenticated user. In
    ///     <see cref="SignInComplianceGateMode.ChallengeOnly" /> the gate may only challenge,
    ///     so deny-class decisions are downgraded to a step-up challenge. When the policy
    ///     cannot produce a decision the gate fails closed only in
    ///     <see cref="SignInComplianceGateMode.Enforce" />; other modes fail open.
    /// </summary>
    private async Task<SignInComplianceDecision> EvaluateSignInComplianceGateAsync(
        SignInComplianceContext context,
        SignInComplianceGateOptions gate,
        CancellationToken cancellationToken)
    {
        try
        {
            var decision = await (compliancePolicy ?? AllowAllSignInCompliancePolicy.Instance)
                .EvaluateAsync(context, cancellationToken).ConfigureAwait(false);
            cancellationToken.ThrowIfCancellationRequested();

            if (gate.Mode == SignInComplianceGateMode.ChallengeOnly && decision.Outcome == SignInComplianceOutcome.Deny)
            {
                return SignInComplianceDecision.Challenge(decision.Reason);
            }

            return decision;
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception exception)
        {
            logger.LogError("Sign-in compliance evaluation failed for user {UserId}: {ErrorType}", context.UserId, exception.GetType().FullName);

            return gate.FailClosed
                ? SignInComplianceDecision.Deny(SignInComplianceReasons.EvaluationFailed)
                : SignInComplianceDecision.Allow;
        }
    }

    /// <summary>
    ///     Audits a non-allow compliance decision. Reason codes are coarse by contract, so
    ///     no verification detail (provider, documents, case references) is ever leaked.
    /// </summary>
    private async Task RecordComplianceAuditEventAsync(
        string actionType,
        Guid? userId,
        Guid? tenantId,
        string? ipAddress,
        string? userAgent,
        string reason,
        SignInComplianceGateMode gateMode)
    {
        if (auditEventSink is null)
        {
            return;
        }

        try
        {
            await auditEventSink.RecordAsync(new AuthenticationAuditEvent(
                actionType,
                userId,
                Success: false,
                Method: "Password",
                IpAddress: ipAddress,
                UserAgent: userAgent,
                TenantId: tenantId,
                ErrorMessage: reason,
                Metadata: new
                {
                    Reason = reason,
                    GateMode = gateMode.ToString(),
                    CorrelationId = httpContextAccessor.HttpContext?.TraceIdentifier
                }),
                CancellationToken.None).ConfigureAwait(false);
        }
        catch (Exception exception)
        {
            logger.LogError("Could not record authentication compliance event {ActionType}: {ErrorType}", actionType, exception.GetType().FullName);
        }
    }

    private async Task<TenantAccessContext> ResolveTenantAccessContextAsync(Guid userId, Guid? requestedTenantId, CancellationToken cancellationToken)
    {
        var memberships = await sender.Send(new global::GameGuild.Identity.Tenants.GetUserMembershipsQuery(userId), cancellationToken).ConfigureAwait(false);

        return TenantAccessContextResolver.Resolve(memberships, requestedTenantId);
    }

    public async Task RevokeRefreshTokenAsync(string token, string ipAddress, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        RefreshTokenLifecycleMetrics.RecordAttempt(RefreshTokenLifecycleOperation.Revoked);
        // Hash the incoming token to match against stored hash
        var hashedToken = refreshTokenHasher.HashToken(token);
        var refreshToken = await refreshTokenRepository.GetByTokenAsync(hashedToken, cancellationToken).ConfigureAwait(false);

        if (refreshToken == null || !refreshToken.IsActive)
        {
            await RecordRefreshRejectionAsync(refreshToken, refreshToken is null ? RefreshTokenLifecycleReason.Unknown :
                refreshToken.IsRevoked ? RefreshTokenLifecycleReason.Revoked : RefreshTokenLifecycleReason.Expired, cancellationToken).ConfigureAwait(false);
            throw new ArgumentException("Invalid token");
        }

        refreshToken.IsRevoked = true;
        refreshToken.RevokedAt = SystemClock.UtcNow;
        refreshToken.RevokedByIp = ipAddress;
        refreshToken.UpdatedAt = SystemClock.UtcNow;

        await refreshTokenRepository.UpdateAsync(refreshToken, cancellationToken).ConfigureAwait(false);

        var session = await sessionManagementService.GetSessionByRefreshTokenAsync(hashedToken, cancellationToken).ConfigureAwait(false);
        if (session != null)
        {
            await sessionManagementService.TerminateSessionAsync(session.Id, SessionTerminationReason.UserLogout, cancellationToken).ConfigureAwait(false);
        }
        await RecordRefreshMutationAsync(new RefreshTokenLifecycleEvent(RefreshTokenLifecycleOperation.Revoked,
            refreshToken.UserId, refreshToken.Id, session?.Id ?? refreshToken.SessionId), cancellationToken).ConfigureAwait(false);

        // In-process revocation telemetry (issue #1199): explicit single-token revocation.
        await AuthenticationEventDispatch.PublishAsync(
            eventPublisher,
            new RefreshTokenRevokedEvent(refreshToken.Id.ToString(), refreshToken.UserId, "Revoked", SystemClock.UtcNow),
            logger,
            cancellationToken).ConfigureAwait(false);
    }

    private Task RecordRefreshMutationAsync(RefreshTokenLifecycleEvent lifecycleEvent, CancellationToken cancellationToken) =>
        lifecycleRecorder?.RecordMutationAsync(lifecycleEvent, cancellationToken) ?? Task.CompletedTask;

    private Task RecordRefreshRejectionAsync(RefreshToken? token, RefreshTokenLifecycleReason reason, CancellationToken cancellationToken) =>
        lifecycleRecorder?.RecordRejectionAsync(new RefreshTokenLifecycleEvent(RefreshTokenLifecycleOperation.Rejected,
            token?.UserId, token?.Id, token?.SessionId, Reason: reason), cancellationToken) ?? Task.CompletedTask;
}
