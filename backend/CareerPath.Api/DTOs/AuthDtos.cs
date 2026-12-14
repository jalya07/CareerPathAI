using System.ComponentModel.DataAnnotations;

namespace CareerPath.Api.DTOs;

public record RegisterRequest(
    [Required, MaxLength(100)] string FullName,
    [Required, EmailAddress] string Email,
    [Required, MinLength(8)] string Password);

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public record AuthResponse(string Token, string UserId, string FullName, string Email);

public record UserDto(string Id, string FullName, string Email, string PreferredLanguage, string? TargetProfession);