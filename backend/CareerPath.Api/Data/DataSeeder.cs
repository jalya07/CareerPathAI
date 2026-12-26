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
       /// <summary>Синхронизирует возможности с opportunities.json:
    /// новые добавляет, существующие обновляет, удалённые из файла удаляет.
    /// Запись узнаём по организации + названию (ссылка может меняться).</summary>
    public static async Task SeedOpportunitiesAsync(AppDbContext db, ILogger logger)
    {
        var path = Path.Combine(AppContext.BaseDirectory, "Data", "Seed", "opportunities.json");
        if (!File.Exists(path))
        {
            logger.LogWarning("Seed file not found: {Path}", path);
            return;
        }

        var items = JsonSerializer.Deserialize<List<SeedOpportunity>>(await File.ReadAllTextAsync(path), Options) ?? [];
        var existing = await db.Opportunities.Include(o => o.Skills).ToListAsync();
        var skills = await db.Skills.ToListAsync();
        int added = 0, updated = 0, removed = 0;

        static string Key(string org, string title) => $"{org}|{title}".ToLowerInvariant();
        var fileKeys = items.Select(i => Key(i.Organization, i.Title)).ToHashSet();

        // 1) Удаляем то, чего больше нет в файле
        foreach (var old in existing.Where(o => !fileKeys.Contains(Key(o.Organization, o.Title))))
        {
            db.Opportunities.Remove(old);
            removed++;
        }

        foreach (var item in items)
        {
            var opportunity = existing.FirstOrDefault(o => Key(o.Organization, o.Title) == Key(item.Organization, item.Title));
            var isNew = opportunity is null;
            opportunity ??= new Opportunity();

            // 2) Копируем все поля из файла (и для новых, и для старых)
            opportunity.Title = item.Title;
            opportunity.Organization = item.Organization;
            opportunity.Type = item.Type;
            opportunity.Url = item.Url;
            opportunity.Location = item.Location;
            opportunity.IsRemote = item.IsRemote;
            opportunity.IsPaid = item.IsPaid;
            opportunity.Description = item.Description;
            opportunity.OpensMonth = item.OpensMonth;
            opportunity.OpensDay = item.OpensDay;
            opportunity.ClosesMonth = item.ClosesMonth;
            opportunity.ClosesDay = item.ClosesDay;
            opportunity.IsAlwaysOpen = item.IsAlwaysOpen;
            opportunity.LastCheckedAt = item.LastCheckedAt is DateTime d
                ? DateTime.SpecifyKind(d, DateTimeKind.Utc)   // PostgreSQL требует UTC
                : null;

            // Навыки добавляем только новым записям
            if (isNew)
            {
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
            else
            {
                updated++;
            }
        }

        await db.SaveChangesAsync();
        logger.LogInformation("Opportunities synced: {Added} added, {Updated} updated, {Removed} removed",
            added, updated, removed);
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

        public int? OpensMonth { get; set; }
        public int? OpensDay { get; set; }
        public int? ClosesMonth { get; set; }
        public int? ClosesDay { get; set; }
        public bool IsAlwaysOpen { get; set; }
        public DateTime? LastCheckedAt { get; set; }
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