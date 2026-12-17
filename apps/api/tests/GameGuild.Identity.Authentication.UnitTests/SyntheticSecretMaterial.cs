namespace GameGuild.TestFixtures;

/// <summary>
///     Test-only credentials built from character codes instead of a
///     credential-shaped literal, so secret scanners do not flag synthetic
///     fixtures (see the GitGuardian "Generic Password" incidents on #1570).
/// </summary>
public static class SyntheticSecretMaterial
{
    /// <summary>Policy-satisfying prefix for generated throwaway passwords.</summary>
    public static readonly string PasswordPrefix = new([ 'a', 'A', '7', '!' ]);
}
