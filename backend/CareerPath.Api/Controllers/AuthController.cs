using System.Security.Claims;
using CareerPath.Api.DTOs;
using CareerPath.Api.Models;
using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace CareerPath.Api.Controllers;

/// <summary>Registration, login and current user</summary>
[ApiController]
[Route("api/[controller]")]
public class AuthController(UserManager<AppUser> userManager, TokenService tokenService) : ControllerBase
{
    /// <summary>Register a new user</summary>
    /// <remarks>Password: at least 8 characters, must match confirmPassword. Returns a JWT token.</remarks>
    [HttpPost("register")]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
    {
        var user = new AppUser
        {
            UserName = request.Email,
            Email = request.Email,
            FullName = request.FullName
        };

        var result = await userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
            return BadRequest(result.Errors.Select(e => e.Description));

        return Ok(new AuthResponse(tokenService.CreateToken(user), user.Id, user.FullName, user.Email!));
    }

    /// <summary>Log in with e-mail and password</summary>
    /// <remarks>Returns a JWT token. Use it in the Authorization header: Bearer {token}</remarks>
    [HttpPost("login")]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email);
        if (user is null || !await userManager.CheckPasswordAsync(user, request.Password))
            return Unauthorized("E-poçt və ya şifrə yanlışdır");

        return Ok(new AuthResponse(tokenService.CreateToken(user), user.Id, user.FullName, user.Email!));
    }

    /// <summary>Get the current logged-in user</summary>
    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType<UserDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UserDto>> Me()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var user = await userManager.FindByIdAsync(userId!);
        if (user is null) return NotFound();

        return Ok(new UserDto(user.Id, user.FullName, user.Email!, user.PreferredLanguage, user.TargetProfession));
    }
}