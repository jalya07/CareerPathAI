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
    
    // Обычное окно набора, повторяется каждый год. null = неизвестно
    public int? OpensMonth { get; set; }     // 4  = апрель
    public int? OpensDay { get; set; }       // 10 = 10-е число
    public int? ClosesMonth { get; set; }    // 5  = май
    public int? ClosesDay { get; set; }      // 10

    public bool IsAlwaysOpen { get; set; }        // проекты и волонтёрство без дедлайна
    public DateTime? LastCheckedAt { get; set; }  // когда данные последний раз проверялись

    public List<OpportunitySkill> Skills { get; set; } = [];
}

public class OpportunitySkill
{
    public int OpportunityId { get; set; }
    public Opportunity Opportunity { get; set; } = null!;

    public int SkillId { get; set; }
    public Skill Skill { get; set; } = null!;
}