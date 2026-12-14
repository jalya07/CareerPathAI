namespace CareerPath.Api.Models;

public class UserSkill
{
    public string UserId { get; set; } = string.Empty;
    public AppUser User { get; set; } = null!;

    public int SkillId { get; set; }
    public Skill Skill { get; set; } = null!;

    public int Level { get; set; }                 // 0–100
    public string Source { get; set; } = "manual"; // "manual" или "cv"
}