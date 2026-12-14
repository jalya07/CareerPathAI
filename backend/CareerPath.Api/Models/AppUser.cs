using Microsoft.AspNetCore.Identity;

namespace CareerPath.Api.Models;

public class AppUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public string PreferredLanguage { get; set; } = "az";
    public string? TargetProfession { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<UserSkill> Skills { get; set; } = [];
    public List<CvDocument> CvDocuments { get; set; } = [];
}