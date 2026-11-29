using Fido2NetLib;
using GameGuild.Configuration;
using GameGuild.Configuration.ApplicationLayer;
using GameGuild.CQRS;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;

namespace GameGuild.Identity.Authentication;

/// <summary>
///     Dependency injection configuration for Authentication Data layer
///     Registers all services, validators, and business logic components WITHOUT MediatR
/// </summary>
public static class DataDependencyInjection
{
    /// <summary>
    ///     Register all Application layer services
    /// </summary>
    /// <param name="services">Service collection</param>
    /// <param name="configuration">Application configuration</param>
    /// <returns>Service collection for chaining</returns>
    public static IServiceCollection AddAuthenticationData(this IServiceCollection services, IConfiguration configuration)
    {
        // Register core authentication services
        RegisterAuthenticationServices(services, configuration);

        // Config-gated certificate blockchain anchoring (safe default: disabled no-op)
        services.AddBlockchainCertificateAnchoring(configuration);

        // Register security services
        RegisterSecurityServices(services, configuration);

        // Register utility services
        RegisterUtilityServices(services);

        // Register validators (FluentValidation)
        RegisterValidators(services);

        // Register CQRS command handlers
        RegisterCommandHandlers(services);

        return services;
    }

    /// <summary>
    ///     Register core authentication services
    /// </summary>
    private static void RegisterAuthenticationServices(IServiceCollection services, IConfiguration configuration)
    {
        var mfaOptions = OptionBuilderUtilities.CreateAndBind(
            configuration,
            MfaOptions.SectionName,
            static () => new MfaOptions());
        var mfaValidation = mfaOptions.Validate();
        if (!mfaValidation.IsValid)
        {
            throw new InvalidOperationException(
                $"Invalid {MfaOptions.SectionName} configuration: {string.Join("; ", mfaValidation.Errors)}");
        }

        var sessionOptions = OptionBuilderUtilities.CreateAndBind(
            configuration,
            SessionOptions.SectionName,
            static () => new SessionOptions());
        var sessionValidation = sessionOptions.Validate();
        if (!sessionValidation.IsValid)
        {
            throw new InvalidOperationException(
                $"Invalid {SessionOptions.SectionName} configuration: {string.Join("; ", sessionValidation.Errors)}");
        }

        services.AddSingleton(mfaOptions);
        // Bind the same section into IOptions<MfaOptions> so consumers that resolve the
        // options object through IOptions (test hosts re-register the IOptions value as
        // the DI singleton) observe configuration, not just the class defaults.
        services.AddOptions<MfaOptions>().Bind(configuration.GetSection(MfaOptions.SectionName));
        services.AddSingleton(sessionOptions);

        var apiKeyLifecycleOptions = OptionBuilderUtilities.CreateAndBind(
            configuration,
            ApiKeyLifecycleOptions.SectionName,
            static () => new ApiKeyLifecycleOptions());
        var apiKeyLifecycleValidation = apiKeyLifecycleOptions.Validate();
        if (!apiKeyLifecycleValidation.IsValid)
        {
            throw new InvalidOperationException(
                $"Invalid {ApiKeyLifecycleOptions.SectionName} configuration: {string.Join("; ", apiKeyLifecycleValidation.Errors)}");
        }

        services.AddSingleton(apiKeyLifecycleOptions);

        services.AddOptions<LocalSignInPolicyOptions>()
            .Bind(configuration.GetSection(LocalSignInPolicyOptions.SectionName))
            .Validate(static options => options.IsValid(), "Email-verification tenant identifiers must be non-empty.")
            .ValidateOnStart();

        // Per-IP budget for passwordless sign-in delivery requests (issue #1090): magic-link
        // and email-code requests share one fixed window per client IP, stored in the
        // distributed cache (Redis in production) so the budget spans API instances.
        services.AddOptions<PasswordlessRequestIpRateLimitOptions>()
            .Bind(configuration.GetSection(PasswordlessRequestIpRateLimitOptions.SectionName))
            .Validate(static options => options.IsValid(), "The passwordless per-IP rate limit must have a positive request count and window.")
            .ValidateOnStart();
        services.AddScoped<IPasswordlessRequestIpRateLimiter, DistributedCachePasswordlessRequestIpRateLimiter>();

        // Configure JWT options from configuration
        services.Configure<JwtOptions>(configuration.GetSection("Jwt"));

        // Sign-in compliance gate (issue #267): safe default is disabled; hosts register a
        // real ISignInCompliancePolicy adapter to compose product compliance signals. The
        // default policy is stateless, so the shared instance is served per scope.
        services.Configure<SignInComplianceGateOptions>(configuration.GetSection(SignInComplianceGateOptions.SectionName));
        services.TryAddScoped<ISignInCompliancePolicy>(static _ => AllowAllSignInCompliancePolicy.Instance);

        // Sign-in geo-fencing (issue #1087): optional country blocking or step-up for
        // enterprise tenants, disabled by default. The effective blocked set composes the
        // platform-wide list with per-tenant additions; country resolution reuses the
        // shared IGeolocationProvider (no-op fallback keeps the gate inert without a host
        // provider because every lookup then resolves to an unknown country, which the
        // policy treats as allowed unless configured to fail closed).
        services.AddOptions<GeoFencingOptions>()
            .Bind(configuration.GetSection(GeoFencingOptions.SectionName))
            .Validate(static options => options.IsValid(), "Geo-fencing country codes must be two-letter ISO 3166-1 alpha-2 values and tenant keys must be tenant IDs.")
            .ValidateOnStart();
        services.AddScoped<IGeoFencingService, GeoFencingService>();

        // Optional password age / rotation policy (issue #1088): disabled by default; a
        // 90-day enterprise baseline is pre-wired. Legacy passwords without a change
        // timestamp rotate on their next change instead of being retroactively expired.
        services.AddOptions<PasswordAgePolicyOptions>()
            .Bind(configuration.GetSection(PasswordAgePolicyOptions.SectionName))
            .Validate(static options => options.IsValid(), "Password-age maximums must be positive and tenant keys must be tenant IDs.")
            .ValidateOnStart();

        // Proactive known-attacker IP blocklist (issue #1089): entries live in the
        // distributed cache (Redis in production, shared by every API instance) and are
        // managed through the admin endpoint. Local password sign-in rejects (default) or
        // steps up matches; lookups fail open.
        services.AddOptions<IpBlocklistOptions>()
            .Bind(configuration.GetSection(IpBlocklistOptions.SectionName))
            .Validate(static options => options.IsValid(), "The IP blocklist default entry lifetime must be positive.")
            .ValidateOnStart();
        services.AddScoped<IIpBlocklistService, DistributedCacheIpBlocklistService>();

        // Tenant maintenance windows (issue #1134): distributed-cache state per tenant, read
        // after tenant resolution during password sign-in; non-admins get a 503 with a retry
        // hint, tenant Owner/Admin and platform SystemAdmin bypass. Lookups fail open — the
        // gate is never allowed to become a platform-wide sign-in outage. Windows are managed
        // out-of-band (operator tooling or a host bridge calling SetMaintenanceAsync); there
        // is deliberately no public endpoint on this module.
        services.AddScoped<ITenantMaintenanceStateService, DistributedCacheTenantMaintenanceStateService>();

        // Register repositories
        // NOTE: IUserRepository is registered by the Users module - no need to register here
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<IRefreshTokenLineageRepository>(provider =>
            provider.GetRequiredService<IRefreshTokenRepository>() as IRefreshTokenLineageRepository
            ?? throw new InvalidOperationException("The refresh-token store must support persisted session and parent lineage."));
        services.AddScoped<IUserSessionRepository, UserSessionRepository>();
        services.AddScoped<IRefreshTokenCleanupRepository>(provider =>
            provider.GetRequiredService<IRefreshTokenRepository>() as IRefreshTokenCleanupRepository
            ?? throw new InvalidOperationException("The refresh-token store must support bounded retention cleanup."));
        services.AddScoped<IUserSessionCleanupRepository>(provider =>
            provider.GetRequiredService<IUserSessionRepository>() as IUserSessionCleanupRepository
            ?? throw new InvalidOperationException("The session store must support bounded retention cleanup."));
        services.AddScoped<IUserMfaConfigurationRepository, UserMfaConfigurationRepository>();
        services.AddScoped<IAuthenticationAttemptRepository, AuthenticationAttemptRepository>();
        services.AddScoped<IAdaptiveBehaviorBaselineRepository, AdaptiveBehaviorBaselineRepository>();
        services.AddScoped<IAuthenticationFlowStateRepository, AuthenticationFlowStateRepository>();
        services.AddScoped<IAuthenticationOrchestrationService, AuthenticationOrchestrationService>();
        services.AddScoped<OrchestratedRiskChallengeVerifier>();
        services.AddScoped<ITrustedDeviceRepository, TrustedDeviceRepository>();
        // Expired/revoked trusted-device pruning (issue #1144); fails soft and retries per interval.
        services.AddHostedService<TrustedDeviceCleanupBackgroundService>();
        // Issue #1085: per-user seen-device registry backing first-seen device detection.
        services.AddScoped<IUserDeviceFingerprintRepository, UserDeviceFingerprintRepository>();
        services.AddScoped<IMfaAttemptRepository, MfaAttemptRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();
        services.AddScoped<GameGuild.Identity.Authorization.IAuthorizationRolePermissionProvider, RolePermissionProvider>();
        services.AddScoped<IServiceAccountRepository, ServiceAccountRepository>();
        services.AddScoped<IExternalLoginRepository, ExternalLoginRepository>();
        // Server-side OAuth link-state store (issue #1181): IDistributedCache-backed (Redis in
        // production), so a link flow started on one instance completes on another.
        services.AddScoped<IOAuthLinkStateStore, DistributedCacheOAuthLinkStateStore>();
        services.AddScoped<IApiKeyRepository, ApiKeyRepository>();
        services.AddHostedService<ApiKeyRotationRevocationBackgroundService>();

        // Core authentication services - focused sub-services
        services.AddScoped<IAuthAttemptService, AuthAttemptService>();
        services.AddScoped<ISuspiciousLoginAlertPublisher, SuspiciousLoginAlertPublisher>();
        services.AddScoped<INewLoginAlertPublisher, NewLoginAlertPublisher>();
        // Sessions-terminated owner notification (issue #1091): recorded when a password
        // change/reset terminates the account's other sessions; the host-side notification
        // bridge turns the durable event into the confirmation email.
        services.AddScoped<IOtherSessionsTerminatedAlertPublisher, OtherSessionsTerminatedAlertPublisher>();
        // Issue #1083: the account lockout policy alerts the owner through the host-side
        // notification bridge when a fresh lockout engages.
        services.AddScoped<IAccountLockoutAlertPublisher, AccountLockoutAlertPublisher>();
        // Issue #1086: concurrent-session-limit evictions notify the evicted session's
        // owner through the host-side notification bridge.
        services.AddScoped<ISessionEvictionAlertPublisher, SessionEvictionAlertPublisher>();
        // Issue #1085: first-seen device sign-ins notify the owner through the host-side
        // notification bridge.
        services.AddScoped<INewDeviceSignInAlertPublisher, NewDeviceSignInAlertPublisher>();
        // Issue #1082: server-side Cloudflare Turnstile verification for password sign-in
        // admission after repeated source-IP failures. An unset secret disables the gate.
        services.AddHttpClient(TurnstileVerificationService.HttpClientName, client => client.Timeout = TimeSpan.FromSeconds(10));
        services.AddScoped<ITurnstileVerificationService>(static provider => new TurnstileVerificationService(
            provider.GetRequiredService<IHttpClientFactory>(),
            provider.GetService<AuthenticationSecurityOptions>() ?? new AuthenticationSecurityOptions(),
            provider.GetRequiredService<ILogger<TurnstileVerificationService>>()));
        // Server-side device metadata: dependency-free user-agent parsing for every session;
        // geolocation stays a pure abstraction (SharedKernel) with a no-op default so a host
        // can plug in an offline GeoIP provider without touching this module.
        services.TryAddSingleton<IUserAgentParser>(static _ => UserAgentParser.Shared);
        services.TryAddSingleton<IGeolocationProvider>(static _ => NoOpGeolocationProvider.Instance);
        services.AddScoped<ILocalAuthService, LocalAuthService>();
        services.AddScoped<IOAuthAuthService, OAuthAuthService>();
        services.AddScoped<IPasswordService, PasswordService>();
        services.AddScoped<IWeb3AuthService, Web3AuthService>();

        // Composite service for backward compatibility
        services.AddScoped<IAuthService, AuthService>();

        services.AddScoped<IJwtTokenService, JwtTokenService>();
        // Issue #1150 reuses the #1082 registration above: sign-up Turnstile enforcement
        // shares the same ITurnstileVerificationService (secret unset disables the gate).
        // Issue #1153: password step-up shared by backup-code regeneration and push-device
        // registration (same hardening the MFA disable flow applies).
        services.AddScoped<IMfaReverificationService, MfaReverificationService>();
        // Issue #1141: process-wide validation-key snapshot shared by JwtTokenService and
        // the bearer middleware; refreshed by the key-rotation store on every key change.
        // TryAdd: the API's security setup registers the same singleton; exactly one
        // instance must exist so rotation refreshes are visible to every reader.
        services.TryAddSingleton<IJwtSigningKeyCache, JwtSigningKeyCache>();
        services.AddScoped<IKeyRotationService, KeyRotationService>();
        services.Configure<KeyRotationOptions>(configuration.GetSection("KeyRotation"));
        // Issue #1141: run the scheduled JWT key rotation (initializes the store with the
        // first signing key and rotates before expiry). Previously the background service
        // existed but was never registered, so the rotation store stayed empty.
        services.AddHostedService<KeyRotationBackgroundService>();
        services.AddScoped<IAuthenticatedSessionIssuer, AuthenticatedSessionIssuer>();
        services.AddScoped<IPasswordHasher, PasswordHasher>();
        services.AddScoped<IOAuthService, OAuthService>();
        // Generic OAuth provider registry (issues #235/#246): each external sign-in
        // provider is a self-contained IOAuthProvider; OAuthService dispatches by
        // provider key with no per-provider switches, so adding a provider is one
        // class plus one registration here. Unconfigured providers stay registered
        // and fail closed on first use (503 at the API surface), mirroring the
        // NoOp-default geolocation provider and the disabled threat-intelligence
        // no-op in this module.
        services.AddScoped<IOAuthProvider, GitHubOAuthProvider>();
        services.AddScoped<IOAuthProvider, GoogleOAuthProvider>();
        services.AddScoped<IOAuthProvider, DiscordOAuthProvider>();
        services.AddScoped<IOAuthProvider, MicrosoftOAuthProvider>();
        services.AddScoped<IOAuthProvider, SteamOpenIdProvider>();
        services.AddScoped<IOAuthProvider, EpicGamesOAuthProvider>();
        services.AddScoped<IOAuthProvider, FacebookOAuthProvider>();
        // Google ID token verifier — cryptographic signature + iss/aud/exp via Google.Apis.Auth.
        // Supersedes OAuthService.ValidateGoogleIdTokenInternalAsync (Todo 3 swaps the only caller).
        services.AddScoped<IGoogleIdTokenVerifier, GoogleIdTokenVerifier>();
        // Generic OIDC federation (enterprise IdPs) — discovery + authorization-code + JWKS ID-token
        // validation, config-gated per Authentication:ExternalProviders:Oidc:<slug> (fail closed).
        services.AddHttpClient(OidcFederationService.HttpClientName, client => client.Timeout = TimeSpan.FromSeconds(10));
        services.AddScoped<IOidcFederationService, OidcFederationService>();
        // SAML 2.0 federation (enterprise IdPs, issue #268) — config-supplied IdP certificates,
        // SP metadata + Assertion Consumer Service validation with single-use InResponseTo
        // correlation (bound to the issued RelayState) and assertion-ID replay protection,
        // persisted atomically in the shared PostgreSQL schema across instances; config-gated
        // per Authentication:ExternalProviders:Saml:<slug> (fail closed).
        services.AddScoped<ISamlProtocolStateStore, PostgreSqlSamlProtocolStateStore>();
        services.AddScoped<ISamlFederationService, SamlFederationService>();
        services.AddScoped<IWeb3Service, Web3Service>();
        services.AddScoped<IServiceAccountService, ServiceAccountService>();

        var redisEnabled = configuration.GetValue<bool>("Redis:Enabled");
        var distributedRevocationEnabled = configuration.GetValue<bool?>("Authentication:TokenRevocation:UseDistributedCache") ?? redisEnabled;
        if (distributedRevocationEnabled)
        {
            services.AddSingleton<ITokenRevocationService, DistributedCacheTokenRevocationService>();
        }
        else
        {
            services.AddSingleton<ITokenRevocationService, InMemoryTokenRevocationService>();
        }

        services.AddSingleton<IVersionedUserTokenRevocationService>(provider =>
            provider.GetRequiredService<ITokenRevocationService>() as IVersionedUserTokenRevocationService
            ?? throw new InvalidOperationException("The token revocation store must support persisted user token versions."));

        // MFA services - focused sub-services
        services.AddScoped<ITotpReplayStore, PostgreSqlTotpReplayStore>();
        // Issue #1117: serializes settings-path MFA mutations per subject (setup, first-verify
        // flip, disable) against concurrent enrollments; singleton so every scope shares the
        // same per-subject claim.
        services.TryAddSingleton<IMfaEnrollmentConcurrencyGuard, MfaEnrollmentConcurrencyGuard>();
        services.AddScoped<ITotpMfaService, TotpMfaService>();
        services.AddScoped<IBackupCodeMfaService, BackupCodeMfaService>();
        services.AddScoped<IMfaAttemptTrackingService, MfaAttemptTrackingService>();
        // SMS OTP factor (issue #244): code lifecycle + delivery through the Notifications SMS
        // channel; the provider port (ISmsSender) is host-configured, fail-closed NoOp default.
        services.AddScoped<ISmsMfaService, SmsMfaService>();
        // Email OTP factor (issue #1152): same code lifecycle posture as SMS, delivered to the
        // account's verified address through the Notifications email channel.
        services.AddScoped<IEmailMfaService, EmailMfaService>();
        // Push approval factor, v1 contract (issue #259): challenge state in IDistributedCache
        // (Redis path in production, mirroring the token revocation store).
        services.AddScoped<IPushMfaService, PushMfaService>();

        // Composite MFA service for backward compatibility
        services.AddScoped<IMfaService, MfaService>();
        services.AddScoped<IMfaSubjectRequirementPolicy, MfaSubjectRequirementPolicy>();
        services.AddScoped<ISignInMfaSubjectReader, PostgreSqlSignInMfaSubjectReader>();
        services.AddScoped<ISignInMfaChallengeStore, PostgreSqlSignInMfaChallengeStore>();
        services.AddScoped<ISessionMfaEvidenceStore, PostgreSqlSessionMfaEvidenceStore>();
        services.AddScoped<ISignInMfaEnrollmentPort, PostgreSqlSignInMfaEnrollmentPort>();
        services.AddScoped<ISignInMfaService, SignInMfaService>();
        services.AddScoped<IStepUpChallengeStore, PostgreSqlStepUpChallengeStore>();
        // #1380: the email step-up factor — challenge-bound codes in the distributed cache,
        // issued one request at a time per challenge.
        services.AddScoped<IStepUpEmailCodeStore, DistributedStepUpEmailCodeStore>();
        services.AddScoped<IStepUpChallengeLock, PostgreSqlStepUpChallengeLock>();
        services.AddScoped<IStepUpEmailCodeService, StepUpEmailCodeService>();
        // #1380, part D.3: the sign-in email change — one pending change per account in
        // the distributed cache, confirmed with a code sent to the new address.
        services.AddScoped<IEmailChangeStore, DistributedEmailChangeStore>();
        services.AddScoped<IEmailChangeService, EmailChangeService>();
        services.AddScoped<IStepUpReceiptService, StepUpReceiptService>();
        services.AddScoped<IStepUpRequirementService, StepUpRequirementService>();
        services.AddHostedService<StepUpChallengeCleanupBackgroundService>();
        // Issue #1191: builds the structured 423 body sensitive actions return when the caller
        // has no valid step-up receipt (the platform trigger the response DTO previously lacked).
        services.AddScoped<IStepUpRequiredResponder, StepUpRequiredResponder>();
        services.AddScoped<IMfaRecoveryRequestStore, PostgreSqlMfaRecoveryRequestStore>();
        // Delegated account recovery with trusted contacts / passkeys (issue #209)
        RegisterAccountRecoveryServices(services, configuration);
        services.TryAddSingleton(TimeProvider.System);

        // Session management
        services.AddScoped<ISessionManagementService, SessionManagementService>();
        // Issue #1179: ITokenRevocationPostCommitCoordinator (transaction-aware routing for
        // session access-token deny-list writes) is implemented by the host composition —
        // see GameGuild.API.Authorization.TransactionAwareTokenRevocationCoordinator.
        // Password change/reset revocation battery (issue #278): mirrors the
        // terminate-everywhere command — refresh tokens revoked, sessions terminated with an
        // audited PasswordChanged reason, and a versioned cutoff covering legacy access tokens.
        services.AddScoped<IPasswordChangeRevocationService, PasswordChangeRevocationService>();

        // Guest access (issue #213): anonymous guest sessions in their own identity namespace —
        // short-lived tokens in a dedicated audience, an IDistributedCache-backed session
        // store, and a one-time upgrade path into authenticated sessions. Options bind from
        // Authentication:Guest with fail-closed validation.
        services.AddOptions<GuestSessionOptions>()
            .Bind(configuration.GetSection(GuestSessionOptions.SectionName))
            .ValidateOnStart();
        services.AddScoped<IGuestTokenService, GuestTokenService>();
        services.AddScoped<IGuestSessionStore, DistributedCacheGuestSessionStore>();
        services.AddScoped<IGuestSessionService, GuestSessionService>();

        // WebAuthn/FIDO2 services
        RegisterWebAuthnServices(services, configuration);
    }

    /// <summary>
    ///     Register WebAuthn/FIDO2 services for passwordless authentication
    /// </summary>
    private static void RegisterWebAuthnServices(IServiceCollection services, IConfiguration configuration)
    {
        // Get WebAuthn configuration
        var webAuthnSection = configuration.GetSection("WebAuthn");
        var serverDomain = webAuthnSection["ServerDomain"] ?? "localhost";
        var serverName = webAuthnSection["ServerName"] ?? "GameGuild";
        var origins = webAuthnSection.GetSection("Origins").Get<HashSet<string>>()
            ?? new HashSet<string> { "https://localhost:3000", "https://localhost:5000" };

        // Register Fido2Configuration
        var fido2Config = new Fido2Configuration
        {
            ServerDomain = serverDomain,
            ServerName = serverName,
            Origins = origins,
            TimestampDriftTolerance = 60000 // 60 seconds
        };

        // Register Fido2 as singleton
        services.AddSingleton(fido2Config);
        services.AddSingleton<IFido2>(sp => new Fido2(sp.GetRequiredService<Fido2Configuration>()));

        // Register WebAuthn repository and sub-services
        services.AddScoped<IWebAuthnCredentialRepository, WebAuthnCredentialRepository>();
        // Distributed challenge store (issue #234): IDistributedCache-backed (Redis in
        // production), so ceremonies started on one instance complete on another.
        services.AddScoped<IWebAuthnSessionStore, DistributedCacheWebAuthnSessionStore>();
        services.AddScoped<IWebAuthnRegistrationService, WebAuthnRegistrationService>();
        services.AddScoped<IWebAuthnAuthenticationService, WebAuthnAuthenticationSubService>();
        services.AddScoped<IWebAuthnCredentialManagementService, WebAuthnCredentialManagementService>();

        // Facade preserves original IWebAuthnService contract for backward compatibility
        services.AddScoped<IWebAuthnService, WebAuthnService>();
    }

    /// <summary>
    ///     Register services for delegated account recovery (issue #209): trusted-contact
    ///     storage, recovery request/approval storage, and the K-of-N threshold evaluator.
    /// </summary>
    private static void RegisterAccountRecoveryServices(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<AccountRecoveryOptions>(configuration.GetSection(AccountRecoveryOptions.SectionName));
        services.AddScoped<ITrustedContactStore, PostgreSqlTrustedContactStore>();
        services.AddScoped<IAccountRecoveryStore, PostgreSqlAccountRecoveryStore>();
        services.AddScoped<IAccountRecoveryThresholdEvaluator, AccountRecoveryThresholdEvaluator>();
    }

    /// <summary>
    ///     Register security-focused services
    /// </summary>
    private static void RegisterSecurityServices(IServiceCollection services, IConfiguration configuration)
    {
        // Anomaly-detection sub-services
        services.AddScoped<IThreatDetectionService, ThreatDetectionService>();
        services.AddScoped<IBehavioralAnalysisService, BehavioralAnalysisService>();
        services.AddScoped<ILoginAttemptAnalysisService, LoginAttemptAnalysisService>();

        // Adaptive (online statistical learning) anomaly detection: EWMA baselines per subject
        // scored alongside the fixed-weight heuristics above. Fails open and abstains on cold start.
        RegisterAdaptiveAnomalyDetection(services, configuration);

        // Credential-stuffing threat intelligence (safe default: local operator-supplied feed)
        RegisterThreatIntelligence(services, configuration);

        // Facade that preserves the original IAuthenticationAnomalyDetectionService contract
        services.AddScoped<AuthenticationAnomalyDetectionService>();
        services.AddScoped<IMagicLinkTokenStore, DatabaseMagicLinkTokenStore>();
        services.AddScoped<IEmailVerificationService, EmailVerificationService>();
        services.AddScoped<IEmailCodeService, EmailCodeService>();
        services.AddScoped<IAuthenticationAnomalyDetectionService, AuthenticationAnomalyDetectionService>();
        services.AddScoped<IUserEnumerationProtectionService, UserEnumerationProtectionService>();
        services.AddScoped<IEncryptionService, EncryptionService>();
        services.AddScoped<ISiemIntegrationService, SiemIntegrationService>();

        // Refresh token hashing service (singleton - stateless)
        services.AddSingleton<IRefreshTokenHasher, RefreshTokenHasher>();

        // Note: These services have interface mismatches and need interface updates
        // to match GameGuild implementation signatures before registering with interfaces
    }

    /// <summary>
    ///     Registers the credential-stuffing threat-intelligence provider selected by
    ///     <c>ThreatIntelligence:Provider</c>. The safe default is <c>LocalFile</c> (an
    ///     operator-supplied local feed, zero external calls); <c>None</c> registers the
    ///     disabled no-op. Unknown providers fail startup so misconfiguration is loud.
    /// </summary>
    private static void RegisterThreatIntelligence(IServiceCollection services, IConfiguration configuration)
    {
        var threatIntelligenceOptions = OptionBuilderUtilities.CreateAndBind(
            configuration,
            ThreatIntelligenceOptions.SectionName,
            static () => new ThreatIntelligenceOptions());
        ValidateThreatIntelligenceOptions(threatIntelligenceOptions);
        services.AddSingleton(threatIntelligenceOptions);

        if (string.Equals(threatIntelligenceOptions.Provider, ThreatIntelligenceOptions.NoneProvider, StringComparison.OrdinalIgnoreCase))
        {
            services.AddSingleton<IThreatIntelligenceProvider>(NullThreatIntelligenceProvider.Instance);
            return;
        }

        services.AddSingleton<IThreatIntelligenceProvider>(static provider =>
            new LocalFileThreatIntelligenceProvider(
                provider.GetRequiredService<ThreatIntelligenceOptions>(),
                provider.GetRequiredService<TimeProvider>(),
                provider.GetRequiredService<ILogger<LocalFileThreatIntelligenceProvider>>(),
                provider.GetService<IServiceScopeFactory>()));
    }

    /// <summary>
    ///     Registers the adaptive anomaly detection options and service. The learned model is
    ///     enabled by default; disabling it via configuration keeps only the heuristic scorer.
    /// </summary>
    private static void RegisterAdaptiveAnomalyDetection(IServiceCollection services, IConfiguration configuration)
    {
        var adaptiveOptions = OptionBuilderUtilities.CreateAndBind(
            configuration,
            AdaptiveAnomalyDetectionOptions.SectionName,
            static () => new AdaptiveAnomalyDetectionOptions());
        if (adaptiveOptions.EwmaAlpha is <= 0 or > 1)
        {
            throw new InvalidOperationException(
                $"Invalid {AdaptiveAnomalyDetectionOptions.SectionName} configuration: EwmaAlpha must be in (0, 1].");
        }

        if (adaptiveOptions.ZScoreThreshold <= 0)
        {
            throw new InvalidOperationException(
                $"Invalid {AdaptiveAnomalyDetectionOptions.SectionName} configuration: ZScoreThreshold must be positive.");
        }

        if (adaptiveOptions.MinimumObservations < 2)
        {
            throw new InvalidOperationException(
                $"Invalid {AdaptiveAnomalyDetectionOptions.SectionName} configuration: MinimumObservations must be at least 2.");
        }

        services.AddSingleton(adaptiveOptions);
        services.AddScoped<IAdaptiveAnomalyDetectionService, AdaptiveAnomalyDetectionService>();
    }

    private static void ValidateThreatIntelligenceOptions(ThreatIntelligenceOptions options)
    {
        var isKnownProvider = string.Equals(options.Provider, ThreatIntelligenceOptions.LocalFileProvider, StringComparison.OrdinalIgnoreCase)
                              || string.Equals(options.Provider, ThreatIntelligenceOptions.NoneProvider, StringComparison.OrdinalIgnoreCase);
        if (!isKnownProvider)
        {
            throw new InvalidOperationException(
                $"Invalid {ThreatIntelligenceOptions.SectionName} configuration: unknown provider '{options.Provider}'. "
                + $"Supported providers are '{ThreatIntelligenceOptions.LocalFileProvider}' (default) and '{ThreatIntelligenceOptions.NoneProvider}'.");
        }

        if (options.MaliciousIpRiskScore is < 0 or > 100 || options.BreachedPasswordRiskScore is < 0 or > 100)
        {
            throw new InvalidOperationException(
                $"Invalid {ThreatIntelligenceOptions.SectionName} configuration: risk scores must be between 0 and 100.");
        }

        if (string.IsNullOrWhiteSpace(options.LocalFile.FilePath))
        {
            throw new InvalidOperationException(
                $"Invalid {ThreatIntelligenceOptions.SectionName} configuration: LocalFile:FilePath must not be empty.");
        }

        if (options.LocalFile.ReloadInterval < TimeSpan.FromSeconds(1))
        {
            throw new InvalidOperationException(
                $"Invalid {ThreatIntelligenceOptions.SectionName} configuration: LocalFile:ReloadInterval must be at least one second.");
        }
    }

    /// <summary>
    ///     Register utility services
    /// </summary>
    private static void RegisterUtilityServices(IServiceCollection services)
    {
        // Register HttpClient for OAuth services
        services.AddHttpClient();
    }

    /// <summary>
    ///     Register FluentValidation validators
    /// </summary>
    private static void RegisterValidators(IServiceCollection services)
    {
        // Register validators explicitly using FluentValidation
        services.AddScoped<FluentValidation.IValidator<LocalSignInCommand>, LocalSignInCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<LocalSignUpCommand>, LocalSignUpCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<RefreshTokenCommand>, RefreshTokenCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<RevokeTokenCommand>, RevokeTokenCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<GoogleIdTokenSignInCommand>, GoogleIdTokenSignInCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<RequestMfaRecoveryCommand>, RequestMfaRecoveryCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<ContinueMfaRecoveryCommand>, ContinueMfaRecoveryCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<ConfirmMfaRecoveryCommand>, ConfirmMfaRecoveryCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<AdminResetUserMfaCommand>, AdminResetUserMfaCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<AddTrustedContactCommand>, AddTrustedContactCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<RemoveTrustedContactCommand>, RemoveTrustedContactCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<ConfirmTrustedContactCommand>, ConfirmTrustedContactCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<RequestAccountRecoveryCommand>, RequestAccountRecoveryCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<CancelAccountRecoveryCommand>, CancelAccountRecoveryCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<ApproveAccountRecoveryCommand>, ApproveAccountRecoveryCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<BeginPasskeyRecoveryApprovalCommand>, BeginPasskeyRecoveryApprovalCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<ApproveAccountRecoveryWithPasskeyCommand>, ApproveAccountRecoveryWithPasskeyCommandValidator>();
        services.AddScoped<FluentValidation.IValidator<CompleteAccountRecoveryResetCommand>, CompleteAccountRecoveryResetCommandValidator>();
    }

    /// <summary>
    ///     Register CQRS command handlers
    /// </summary>
    private static void RegisterCommandHandlers(IServiceCollection services)
    {
        // Register command handlers for local authentication
        services.AddScoped<IRequestHandler<LocalSignUpCommand, SignInResponse>, LocalSignUpHandler>();
        services.AddScoped<IRequestHandler<LocalSignInCommand, SignInResponse>, LocalSignInHandler>();
        services.AddScoped<IRequestHandler<CompleteMfaSignInCommand, SignInResponse>, CompleteMfaSignInHandler>();
        services.AddScoped<IRequestHandler<PolymorphicSignInCommand, SignInResponse>, PolymorphicSignInHandler>();
        services.AddScoped<IRequestHandler<RefreshTokenCommand, SignInResponse>, RefreshTokenHandler>();
        services.AddScoped<IRequestHandler<GoogleIdTokenSignInCommand, SignInResponse>, GoogleIdTokenSignInHandler>();
        services.AddScoped<IRequestHandler<SendEmailVerificationCommand, EmailVerificationResponse>, SendEmailVerificationCommandHandler>();
        services.AddScoped<IRequestHandler<VerifyEmailCommand, EmailVerificationResult>, VerifyEmailCommandHandler>();
        services.AddScoped<IRequestHandler<RequestPasswordResetCommand, PasswordResetRequestResult>, RequestPasswordResetCommandHandler>();
        services.AddScoped<IRequestHandler<ResetPasswordCommand, PasswordResetResult>, ResetPasswordCommandHandler>();
        services.AddScoped<IRequestHandler<ChangePasswordCommand, PasswordChangeResult>, ChangePasswordCommandHandler>();
        services.AddScoped<IRequestHandler<RequestMagicLinkCommand, MagicLinkRequestResult>, RequestMagicLinkCommandHandler>();
        services.AddScoped<IRequestHandler<ConsumeMagicLinkCommand, SignInResponse>, ConsumeMagicLinkCommandHandler>();
        services.AddScoped<IRequestHandler<RequestEmailCodeCommand, EmailCodeRequestResult>, RequestEmailCodeCommandHandler>();
        services.AddScoped<IRequestHandler<ConsumeEmailCodeCommand, SignInResponse>, ConsumeEmailCodeCommandHandler>();
        services.AddScoped<IRequestHandler<RequestMfaRecoveryCommand, MfaRecoveryRequestResult>, RequestMfaRecoveryCommandHandler>();
        services.AddScoped<IRequestHandler<ContinueMfaRecoveryCommand, MfaRecoveryContinueResult>, ContinueMfaRecoveryCommandHandler>();
        services.AddScoped<IRequestHandler<ConfirmMfaRecoveryCommand, MfaRecoveryConfirmResult>, ConfirmMfaRecoveryCommandHandler>();
        services.AddScoped<IRequestHandler<CancelMfaRecoveryCommand, MfaRecoveryCancelResult>, CancelMfaRecoveryCommandHandler>();
        services.AddScoped<IRequestHandler<AdminResetUserMfaCommand, AdminResetUserMfaResult>, AdminResetUserMfaCommandHandler>();
        services.AddScoped<IRequestHandler<AddTrustedContactCommand, TrustedContactActionResult>, AddTrustedContactCommandHandler>();
        services.AddScoped<IRequestHandler<RemoveTrustedContactCommand, TrustedContactActionResult>, RemoveTrustedContactCommandHandler>();
        services.AddScoped<IRequestHandler<ConfirmTrustedContactCommand, TrustedContactConfirmResult>, ConfirmTrustedContactCommandHandler>();
        services.AddScoped<IRequestHandler<RequestAccountRecoveryCommand, AccountRecoveryRequestResult>, RequestAccountRecoveryCommandHandler>();
        services.AddScoped<IRequestHandler<CancelAccountRecoveryCommand, AccountRecoveryCancelResult>, CancelAccountRecoveryCommandHandler>();
        services.AddScoped<IRequestHandler<ApproveAccountRecoveryCommand, AccountRecoveryApprovalResult>, ApproveAccountRecoveryCommandHandler>();
        services.AddScoped<IRequestHandler<BeginPasskeyRecoveryApprovalCommand, WebAuthnAuthenticationOptionsResult>, BeginPasskeyRecoveryApprovalCommandHandler>();
        services.AddScoped<IRequestHandler<ApproveAccountRecoveryWithPasskeyCommand, AccountRecoveryApprovalResult>, ApproveAccountRecoveryWithPasskeyCommandHandler>();
        services.AddScoped<IRequestHandler<CompleteAccountRecoveryResetCommand, AccountRecoveryResetResult>, CompleteAccountRecoveryResetCommandHandler>();
        
        // Logout handler with immediate token revocation
        services.AddScoped<IRequestHandler<LogoutCommand, LogoutResponse>, LogoutHandler>();
    }
}
