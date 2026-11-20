$ErrorActionPreference = 'Stop'
$root = (Get-Location).Path
$api = Join-Path $root 'src/ReactDotNetCrud.Api'
$app = Join-Path $root 'src/ReactDotNetCrud.Application'
$infra = Join-Path $root 'src/ReactDotNetCrud.Infrastructure'
$domain = Join-Path $root 'src/ReactDotNetCrud.Domain'
foreach ($p in @($api,$app,$infra,$domain)) { if (-not (Test-Path $p)) { throw "Project directory not found: $p. Run this script from the solution root." } }
function Write-Source([string]$path,[string]$content) {
  $parent = Split-Path -Parent $path
  New-Item -ItemType Directory -Force -Path $parent | Out-Null
  [System.IO.File]::WriteAllText($path, $content, [System.Text.UTF8Encoding]::new($false))
  Write-Host "Wrote $path"
}
$backup = Join-Path $root ('backend-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $backup | Out-Null
foreach ($p in @('src/ReactDotNetCrud.Api/Program.cs','src/ReactDotNetCrud.Api/appsettings.json')) {
  if (Test-Path $p) { $dest = Join-Path $backup $p; New-Item -ItemType Directory -Force -Path (Split-Path $dest -Parent) | Out-Null; Copy-Item $p $dest }
}
Write-Host "Backup of existing API configuration: $backup"
Write-Source (Join-Path $app 'DTOs/Auth/RegisterRequest.cs') @'
using System.ComponentModel.DataAnnotations;
namespace ReactDotNetCrud.Application.DTOs.Auth;
public class RegisterRequest
{
    [Required, StringLength(150, MinimumLength = 2)]
    public string Name { get; set; } = string.Empty;
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;
    [Required, MinLength(8)]
    public string Password { get; set; } = string.Empty;
}
'@
Write-Source (Join-Path $app 'DTOs/Auth/LoginRequest.cs') @'
using System.ComponentModel.DataAnnotations;
namespace ReactDotNetCrud.Application.DTOs.Auth;
public class LoginRequest
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;
    [Required]
    public string Password { get; set; } = string.Empty;
}
'@
Write-Source (Join-Path $app 'DTOs/Auth/AuthResponse.cs') @'
namespace ReactDotNetCrud.Application.DTOs.Auth;
public class AuthResponse
{
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
}
'@
Write-Source (Join-Path $app 'Interfaces/IAuthService.cs') @'
using ReactDotNetCrud.Application.DTOs.Auth;
namespace ReactDotNetCrud.Application.Interfaces;
public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default);
    Task<AuthResponse?> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
}
'@
Write-Source (Join-Path $app 'DTOs/Products/ProductRequest.cs') @'
using System.ComponentModel.DataAnnotations;
namespace ReactDotNetCrud.Application.DTOs.Products;
public class ProductRequest
{
    [Required, StringLength(200, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;
    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
    [Range(typeof(decimal), "0", "9999999999999999")]
    public decimal Price { get; set; }
    [Range(0, int.MaxValue)]
    public int StockQuantity { get; set; }
}
'@
Write-Source (Join-Path $infra 'Services/AuthService.cs') @'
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
'@
Write-Source (Join-Path $api 'Controllers/AuthController.cs') @'
using Microsoft.AspNetCore.Mvc;
using ReactDotNetCrud.Application.DTOs.Auth;
using ReactDotNetCrud.Application.Interfaces;
namespace ReactDotNetCrud.Api.Controllers;
[ApiController]
[Route("api/auth")]
public class AuthController(IAuthService auth) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request, CancellationToken cancellationToken)
    {
        try { return Ok(await auth.RegisterAsync(request, cancellationToken)); }
        catch (InvalidOperationException ex) when (ex.Message == "Email is already registered.") { return Conflict(new { message = ex.Message }); }
    }
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var result = await auth.LoginAsync(request, cancellationToken);
        return result is null ? Unauthorized(new { message = "Invalid credentials." }) : Ok(result);
    }
}
'@
Write-Source (Join-Path $api 'Controllers/ProductsController.cs') @'
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReactDotNetCrud.Application.DTOs.Products;
using ReactDotNetCrud.Domain.Entities;
using ReactDotNetCrud.Infrastructure.Persistence;
namespace ReactDotNetCrud.Api.Controllers;
[ApiController]
[Authorize]
[Route("api/products")]
public class ProductsController(ApplicationDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<Product>>> GetAll(CancellationToken cancellationToken) =>
        Ok(await db.Products.AsNoTracking().OrderBy(p => p.Name).ToListAsync(cancellationToken));
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<Product>> Get(Guid id, CancellationToken cancellationToken)
    {
        var product = await db.Products.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, cancellationToken);
        return product is null ? NotFound() : Ok(product);
    }
    [HttpPost]
    public async Task<ActionResult<Product>> Create(ProductRequest request, CancellationToken cancellationToken)
    {
        var product = new Product { Name = request.Name.Trim(), Description = request.Description, Price = request.Price, StockQuantity = request.StockQuantity };
        db.Products.Add(product);
        await db.SaveChangesAsync(cancellationToken);
        return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
    }
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, ProductRequest request, CancellationToken cancellationToken)
    {
        var product = await db.Products.FindAsync(new object[] { id }, cancellationToken);
        if (product is null) return NotFound();
        product.Name = request.Name.Trim();
        product.Description = request.Description;
        product.Price = request.Price;
        product.StockQuantity = request.StockQuantity;
        await db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var product = await db.Products.FindAsync(new object[] { id }, cancellationToken);
        if (product is null) return NotFound();
        db.Products.Remove(product);
        await db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }
}
'@
Write-Source (Join-Path $api 'Program.cs') @'
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using ReactDotNetCrud.Application.Interfaces;
using ReactDotNetCrud.Infrastructure.Persistence;
using ReactDotNetCrud.Infrastructure.Services;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") ?? throw new InvalidOperationException("DefaultConnection is missing.");
builder.Services.AddDbContext<ApplicationDbContext>(options => options.UseSqlite(connectionString));
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddCors(options => options.AddPolicy("ReactDev", policy => policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173").AllowAnyHeader().AllowAnyMethod()));
var jwtKey = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("Set Jwt__Key environment variable before running the API.");
if (Encoding.UTF8.GetByteCount(jwtKey) < 32) throw new InvalidOperationException("JWT signing key must be at least 32 bytes.");
var issuer = builder.Configuration["Jwt:Issuer"] ?? "ReactDotNetCrud";
var audience = builder.Configuration["Jwt:Audience"] ?? "ReactDotNetCrud.React";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = issuer,
        ValidAudience = audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        ClockSkew = TimeSpan.FromSeconds(30)
    };
});
builder.Services.AddAuthorization();
var app = builder.Build();
if (app.Environment.IsDevelopment()) { app.MapOpenApi(); app.UseSwagger(); app.UseSwaggerUI(); }
app.UseCors("ReactDev");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
'@
Write-Source (Join-Path $api 'appsettings.json') @'
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=reactdotnetcrud.db"
  },
  "Jwt": {
    "Issuer": "ReactDotNetCrud",
    "Audience": "ReactDotNetCrud.React"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
'@
Write-Host 'Installing API packages...'
dotnet add (Join-Path $api 'ReactDotNetCrud.Api.csproj') package Swashbuckle.AspNetCore --version '10.*'
if ($LASTEXITCODE -ne 0) { throw 'Failed to install Swagger package.' }
dotnet add (Join-Path $infra 'ReactDotNetCrud.Infrastructure.csproj') package Microsoft.Extensions.Identity.Core --version '10.*'
if ($LASTEXITCODE -ne 0) { throw 'Failed to install password hashing package.' }
dotnet add (Join-Path $infra 'ReactDotNetCrud.Infrastructure.csproj') package System.IdentityModel.Tokens.Jwt --version '8.*'
if ($LASTEXITCODE -ne 0) { throw 'Failed to install JWT package.' }
dotnet add (Join-Path $infra 'ReactDotNetCrud.Infrastructure.csproj') package Microsoft.Extensions.Configuration.Abstractions --version '10.*'
if ($LASTEXITCODE -ne 0) { throw 'Failed to install configuration abstractions package.' }
Write-Host 'Building solution...'
dotnet build
if ($LASTEXITCODE -ne 0) { throw 'Build failed. See errors above.' }
Write-Host 'Backend generated and built successfully.' -ForegroundColor Green
Write-Host 'To start the API in this PowerShell session:'
Write-Host '$env:Jwt__Key = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))'
Write-Host 'dotnet run --project src/ReactDotNetCrud.Api --urls http://localhost:5080'
Write-Host 'Swagger: http://localhost:5080/swagger'
