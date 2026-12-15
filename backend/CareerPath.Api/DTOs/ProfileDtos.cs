namespace CareerPath.Api.DTOs;

public record UserSkillDto(string Name, int Level, string Source);

public record SkillGapDto(string SkillName, int CurrentLevel, int RequiredLevel);

public record ProfessionMatchDto(string Name, int MatchPercent, List<string> KeySkills, List<SkillGapDto> Gaps);

public record ProfileOverviewDto(
    int CompletionPercent,
    string? TargetProfession,
    List<UserSkillDto> Skills,
    List<ProfessionMatchDto> TopMatches,
    ProfessionMatchDto? TargetMatch);

public record SetTargetRequest(string Name);