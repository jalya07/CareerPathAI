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
    
        /// <summary>Добавляет возможности из opportunities.json, которых ещё нет в базе (по ссылке)</summary>
    public static async Task SeedOpportunitiesAsync(AppDbContext db, ILogger logger)
    {
        var path = Path.Combine(AppContext.BaseDirectory, "Data", "Seed", "opportunities.json");
        if (!File.Exists(path))
        {
            logger.LogWarning("Seed file not found: {Path}", path);
            return;
        }

        var items = JsonSerializer.Deserialize<List<SeedOpportunity>>(await File.ReadAllTextAsync(path), Options) ?? [];
        var existingUrls = (await db.Opportunities.Select(o => o.Url).ToListAsync()).ToHashSet();
        var skills = await db.Skills.ToListAsync();
        var added = 0;

        foreach (var item in items.Where(i => !existingUrls.Contains(i.Url)))
        {
            var opportunity = new Opportunity
            {
                Title = item.Title,
                Organization = item.Organization,
                Type = item.Type,
                Url = item.Url,
                Location = item.Location,
                IsRemote = item.IsRemote,
                IsPaid = item.IsPaid,
                Description = item.Description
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
                opportunity.Skills.Add(new OpportunitySkill { Skill = skill });
            }

            db.Opportunities.Add(opportunity);
            added++;
        }

        if (added > 0)
        {
            await db.SaveChangesAsync();
            logger.LogInformation("Seeded {Count} opportunities", added);
        }
    }

    private class SeedOpportunity
    {
        public string Title { get; set; } = string.Empty;
        public string Organization { get; set; } = string.Empty;
        public OpportunityType Type { get; set; }
        public string Url { get; set; } = string.Empty;
        public string Location { get; set; } = "Bakı";
        public bool IsRemote { get; set; }
        public bool IsPaid { get; set; }
        public string Description { get; set; } = string.Empty;
        public List<string> Skills { get; set; } = [];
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