namespace CareerPath.Api.Models;

public enum CourseType { Course, Certificate, Bootcamp }

public class Course
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Provider { get; set; } = string.Empty; // Coursera, Google, Code Academy...
    public string Url { get; set; } = string.Empty;
    public CourseType Type { get; set; }
    public decimal PriceAzn { get; set; }                // 0 = бесплатно
    public bool IsOnline { get; set; } = true;
    public string? City { get; set; }
    public int DurationWeeks { get; set; }
    public string Language { get; set; } = "en";

    public bool IsFree => PriceAzn == 0;                 // в базу не сохраняется

    public List<CourseSkill> Skills { get; set; } = [];
}

public class CourseSkill
{
    public int CourseId { get; set; }
    public Course Course { get; set; } = null!;

    public int SkillId { get; set; }
    public Skill Skill { get; set; } = null!;
}