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