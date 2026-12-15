using System.Text.Json;
using System.Text.Json.Serialization;
using CareerPath.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Data;

public static class DataSeeder
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    /// <summary>Добавляет курсы из courses.json, которых ещё нет в базе (проверка по ссылке)</summary>
    public static async Task SeedCoursesAsync(AppDbContext db, ILogger logger)
    {
        var path = Path.Combine(AppContext.BaseDirectory, "Data", "Seed", "courses.json");
        if (!File.Exists(path))
        {
            logger.LogWarning("Seed file not found: {Path}", path);
            return;
        }

        var items = JsonSerializer.Deserialize<List<SeedCourse>>(await File.ReadAllTextAsync(path), Options) ?? [];
        var existingUrls = (await db.Courses.Select(c => c.Url).ToListAsync()).ToHashSet();
        var skills = await db.Skills.ToListAsync();
        var added = 0;

        foreach (var item in items.Where(i => !existingUrls.Contains(i.Url)))
        {
            var course = new Course
            {
                Title = item.Title,
                Provider = item.Provider,
                Url = item.Url,
                Type = item.Type,
                PricingType = item.PricingType,
                PriceAzn = item.PriceAzn,
                DurationWeeks = item.DurationWeeks,
                IsOnline = item.IsOnline,
                City = item.City,
                Language = item.Language
            };

            foreach (var name in item.Skills.Select(s => s.Trim()).Distinct(StringComparer.OrdinalIgnoreCase))
            {
                var skill = skills.FirstOrDefault(s => s.Name.Equals(name, StringComparison.OrdinalIgnoreCase));
                if (skill is null)
                {
                    skill = new Skill { Name = name };
                    db.Skills.Add(skill);
                    skills.Add(skill);
                }
                course.Skills.Add(new CourseSkill { Skill = skill });
            }

            db.Courses.Add(course);
            added++;
        }

        if (added > 0)
        {
            await db.SaveChangesAsync();
            logger.LogInformation("Seeded {Count} courses", added);
        }
    }

    private class SeedCourse
    {
        public string Title { get; set; } = string.Empty;
        public string Provider { get; set; } = string.Empty;
        public string Url { get; set; } = string.Empty;
        public CourseType Type { get; set; }
        public PricingType PricingType { get; set; }
        public decimal PriceAzn { get; set; }
        public int DurationWeeks { get; set; }
        public bool IsOnline { get; set; } = true;
        public string? City { get; set; }
        public string Language { get; set; } = "en";
        public List<string> Skills { get; set; } = [];
    }
}