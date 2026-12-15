namespace CareerPath.Api.Models;

public enum CourseType { Course, Certificate, Bootcamp }

public enum PricingType { Free, OneTime, Monthly }

public class Course
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Provider { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public CourseType Type { get; set; }
    public PricingType PricingType { get; set; }
    public decimal PriceAzn { get; set; }          // Monthly → цена за месяц, OneTime → вся сумма
    public bool IsOnline { get; set; } = true;
    public string? City { get; set; }
    public int DurationWeeks { get; set; }
    public string Language { get; set; } = "en";

    public bool IsFree => PricingType == PricingType.Free;

    /// <summary>Полная стоимость: для подписки — цена × количество месяцев</summary>
    public decimal TotalCostAzn => PricingType switch
    {
        PricingType.Free => 0,
        PricingType.Monthly => PriceAzn * Math.Max(1, (int)Math.Ceiling(DurationWeeks / 4.0)),
        _ => PriceAzn
    };

    public List<CourseSkill> Skills { get; set; } = [];
}

public class CourseSkill
{
    public int CourseId { get; set; }
    public Course Course { get; set; } = null!;

    public int SkillId { get; set; }
    public Skill Skill { get; set; } = null!;
}