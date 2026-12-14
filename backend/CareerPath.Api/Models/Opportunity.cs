namespace CareerPath.Api.Models;

public enum OpportunityType { Internship, Job, Volunteering, Project }

public class Opportunity
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Organization { get; set; } = string.Empty;
    public OpportunityType Type { get; set; }
    public string Url { get; set; } = string.Empty;      // официальная страница подачи
    public string Location { get; set; } = "Bakı";
    public bool IsRemote { get; set; }
    public bool IsPaid { get; set; }
    public DateTime? Deadline { get; set; }
    public string Description { get; set; } = string.Empty;

    public List<OpportunitySkill> Skills { get; set; } = [];
}

public class OpportunitySkill
{
    public int OpportunityId { get; set; }
    public Opportunity Opportunity { get; set; } = null!;

    public int SkillId { get; set; }
    public Skill Skill { get; set; } = null!;
}