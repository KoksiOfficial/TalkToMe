using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Server.Auth;

namespace Server.Tests.Auth;

public sealed class JwtTokenBuilderTests
{
    private const string SigningKey = "TalkToMe-test-signing-key-32bytes!";
    private const string OtherSigningKey = "TalkToMe-other-signing-key-32byte";

    [Fact]
    public void Build_ReturnsTokenThatValidatesWithConfiguredKeyIssuerAndAudience()
    {
        var options = CreateOptions();
        var builder = CreateBuilder(options);
        var userId = Guid.NewGuid();

        var token = builder.Build(userId, "Kovalchuk");

        var principal = Validate(token, options);
        Assert.Equal(userId.ToString(), principal.FindFirst(JwtRegisteredClaimNames.Sub)?.Value);
    }

    [Fact]
    public void Build_WritesUserIdAndDisplayNameClaims()
    {
        var builder = CreateBuilder(CreateOptions());
        var userId = Guid.NewGuid();
        const string displayName = "Kovalchuk";

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(builder.Build(userId, displayName));

        Assert.Equal(userId.ToString(), jwt.Subject);
        Assert.Equal(displayName, jwt.Claims.Single(claim => claim.Type == JwtRegisteredClaimNames.UniqueName).Value);
        Assert.Equal(userId.ToString(), jwt.Claims.Single(claim => claim.Type == ClaimTypes.NameIdentifier).Value);
        Assert.Equal(displayName, jwt.Claims.Single(claim => claim.Type == ClaimTypes.Name).Value);
        Assert.False(string.IsNullOrWhiteSpace(jwt.Id));
    }

    [Fact]
    public void Build_SetsLifetimeFromOptions()
    {
        var options = CreateOptions(lifetimeHours: 8);
        var builder = CreateBuilder(options);

        var jwt = new JwtSecurityTokenHandler().ReadJwtToken(builder.Build(Guid.NewGuid(), "Kovalchuk"));

        Assert.Equal(TimeSpan.FromHours(8), builder.Lifetime);
        Assert.Equal(TimeSpan.FromHours(8), jwt.ValidTo - jwt.ValidFrom);
        Assert.Equal(options.Issuer, jwt.Issuer);
        Assert.Contains(options.Audience, jwt.Audiences);
        Assert.Equal(SecurityAlgorithms.HmacSha256, jwt.SignatureAlgorithm);
    }

    [Fact]
    public void Build_TokenFailsValidationWithDifferentSigningKey()
    {
        var builder = CreateBuilder(CreateOptions());
        var token = builder.Build(Guid.NewGuid(), "Kovalchuk");
        var otherOptions = CreateOptions(signingKey: OtherSigningKey);

        Assert.ThrowsAny<SecurityTokenException>(() => Validate(token, otherOptions));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("too-short-signing-key")]
    public void Constructor_ThrowsWhenSigningKeyIsMissingOrShorterThan32Bytes(string? signingKey)
    {
        var options = CreateOptions(signingKey: signingKey!);

        var exception = Assert.Throws<InvalidOperationException>(() => CreateBuilder(options));
        Assert.Equal("Jwt:SigningKey must be at least 32 bytes.", exception.Message);
    }

    private static JwtOptions CreateOptions(
        string signingKey = SigningKey,
        int lifetimeHours = 8)
    {
        return new JwtOptions
        {
            Issuer = "TalkToMe",
            Audience = "TalkToMe.Client",
            SigningKey = signingKey,
            LifetimeHours = lifetimeHours
        };
    }

    private static JwtTokenBuilder CreateBuilder(JwtOptions options)
    {
        return new JwtTokenBuilder(Options.Create(options));
    }

    private static ClaimsPrincipal Validate(string token, JwtOptions options)
    {
        var handler = new JwtSecurityTokenHandler
        {
            MapInboundClaims = false
        };

        return handler.ValidateToken(token, new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateIssuerSigningKey = true,
            ValidateLifetime = true,
            ValidIssuer = options.Issuer,
            ValidAudience = options.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(options.SigningKey)),
            ClockSkew = TimeSpan.FromMinutes(1)
        }, out _);
    }
}
