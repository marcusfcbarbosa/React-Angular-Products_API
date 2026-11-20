using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using ReactDotNetCrud.Application.DTOs.Auth;
using ReactDotNetCrud.Application.Interfaces;
using ReactDotNetCrud.Domain.Entities;
using ReactDotNetCrud.Infrastructure.Persistence;
namespace ReactDotNetCrud.Infrastructure.Services;
public sealed class AuthService(ApplicationDbContext db, IConfiguration configuration) : IAuthService
{
    private readonly PasswordHasher<User> _passwordHasher = new();
    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await db.Users.AnyAsync(u => u.Email == email, cancellationToken))
            throw new InvalidOperationException("Email is already registered.");
        var user = new User { Name = request.Name.Trim(), Email = email };
        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);
        db.Users.Add(user);
        await db.SaveChangesAsync(cancellationToken);
        return CreateResponse(user);
    }
    public async Task<AuthResponse?> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email, cancellationToken);
        if (user is null) return null;
        var result = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed) return null;
        if (result == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);
            await db.SaveChangesAsync(cancellationToken);
        }
        return CreateResponse(user);
    }
    private AuthResponse CreateResponse(User user)
    {
        var key = configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT signing key is missing. Set Jwt__Key environment variable.");
        if (Encoding.UTF8.GetByteCount(key) < 32) throw new InvalidOperationException("JWT signing key must be at least 32 bytes.");
        var issuer = configuration["Jwt:Issuer"] ?? "ReactDotNetCrud";
        var audience = configuration["Jwt:Audience"] ?? "ReactDotNetCrud.React";
        var expiresAt = DateTime.UtcNow.AddHours(2);
        var claims = new[] { new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()), new Claim(JwtRegisteredClaimNames.Email, user.Email), new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()) };
        var credentials = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)), SecurityAlgorithms.HmacSha256);
        var jwt = new JwtSecurityToken(issuer, audience, claims, expires: expiresAt, signingCredentials: credentials);
        return new AuthResponse { UserId = user.Id, Name = user.Name, Email = user.Email, Token = new JwtSecurityTokenHandler().WriteToken(jwt), ExpiresAt = expiresAt };
    }
}