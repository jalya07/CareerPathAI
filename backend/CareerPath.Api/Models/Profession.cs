namespace CareerPath.Api.Models;

public class Profession
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsAiGenerated { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<ProfessionSkill> Skills { get; set; } = [];
}

public class ProfessionSkill
{
    public int ProfessionId { get; set; }
    public Profession Profession { get; set; } = null!;

    public int SkillId { get; set; }
    public Skill Skill { get; set; } = null!;

    public int RequiredLevel { get; set; } // 0–100
}