namespace CareerPath.Api.DTOs;

public record CourseDto(
    int Id, string Title, string Provider, string Url,
    string Type, string PricingType, decimal PriceAzn, decimal TotalCostAzn, bool IsFree,
    int DurationWeeks, bool IsOnline, string? City, List<string> Skills);

/// <summary>Один недостающий навык и курсы, которые его закрывают</summary>
public record SkillPlanItem(
    string SkillName, int CurrentLevel, int RequiredLevel,
    CourseDto? FreeOption, CourseDto? PaidOption);

public record PlanCost(decimal TotalAzn, int TotalWeeks, int CourseCount);

/// <summary>Учебный план под профессию со стоимостью</summary>
public record LearningPlanDto(
    string Profession,
    int MatchPercent,
    List<SkillPlanItem> Items,
    PlanCost FreePlan,          // максимально бесплатно
    PlanCost CertifiedPlan,     // с официальными сертификатами
    List<string> SkillsWithoutCourses);