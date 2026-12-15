namespace CareerPath.Api.DTOs;

public class CvAnalysisResult
{
    public string Summary { get; set; } = string.Empty;
    public int CvScore { get; set; }                       // качество CV 0–100
    public List<AnalyzedSkill> Skills { get; set; } = [];
    public List<ExperienceItem> Experience { get; set; } = [];
    public List<EducationItem> Education { get; set; } = [];
    public List<SuggestedProfession> SuggestedProfessions { get; set; } = [];
    public List<string> Strengths { get; set; } = [];
    public List<string> Improvements { get; set; } = [];  // советы по CV
}

public class AnalyzedSkill
{
    public string Name { get; set; } = string.Empty;
    public int Level { get; set; }                         // 0–100
    public string Category { get; set; } = string.Empty;   // technical / soft / language / tool
}

public class ExperienceItem
{
    public string Title { get; set; } = string.Empty;
    public string Organization { get; set; } = string.Empty;
    public string Period { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class EducationItem
{
    public string Degree { get; set; } = string.Empty;
    public string Institution { get; set; } = string.Empty;
    public string Period { get; set; } = string.Empty;
}

public class SuggestedProfession
{
    public string Name { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
}