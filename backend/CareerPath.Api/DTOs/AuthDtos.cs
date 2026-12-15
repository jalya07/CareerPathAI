using System.ComponentModel.DataAnnotations;

namespace CareerPath.Api.DTOs;

public class RegisterRequest
{
    [Required, MaxLength(100)]
    public string FullName { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(8)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [Compare(nameof(Password), ErrorMessage = "Şifrələr eyni deyil")]
    public string ConfirmPassword { get; set; } = string.Empty;
}

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public record AuthResponse(string Token, string UserId, string FullName, string Email);

public record UserDto(string Id, string FullName, string Email, string PreferredLanguage, string? TargetProfession);