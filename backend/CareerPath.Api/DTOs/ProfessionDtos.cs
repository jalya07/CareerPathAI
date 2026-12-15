namespace CareerPath.Api.DTOs;

public record ProfessionSkillDto(string SkillName, int RequiredLevel);

public record ProfessionDto(int Id, string Name, string Description, bool IsAiGenerated, List<ProfessionSkillDto> Skills);

// Формат ответа AI
public class AiProfessionRequirements
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<AiRequiredSkill> Skills { get; set; } = [];
}

public class AiRequiredSkill
{
    public string Name { get; set; } = string.Empty;
    public int RequiredLevel { get; set; }
}