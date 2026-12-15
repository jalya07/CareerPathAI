using CareerPath.Api.Data;
using CareerPath.Api.DTOs;
using CareerPath.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Services;

public class ProfessionService(AppDbContext db, GeminiService gemini)
{
    /// <summary>Возвращает профессию из базы, а если её нет — спрашивает AI и сохраняет</summary>
    public async Task<Profession?> GetOrCreateAsync(string name, CancellationToken ct)
    {
        name = name.Trim();
        if (name.Length is < 2 or > 100) return null;

        // 1. Уже есть в базе?
        var existing = await FindByNameAsync(name, ct);
        if (existing is not null) return existing;

        // 2. Спрашиваем AI
        var ai = await gemini.GenerateAsync<AiProfessionRequirements>(SystemPrompt, $"Profession: {name}", ct);
        if (ai is null || string.IsNullOrWhiteSpace(ai.Name) || ai.Skills.Count == 0) return null;

        // 3. AI мог нормализовать название ("data analitik" → "Data Analyst"). Вдруг такая уже есть?
        var canonical = ai.Name.Trim();
        existing = await FindByNameAsync(canonical, ct);
        if (existing is not null) return existing;

        // 4. Сохраняем новую профессию с навыками
        var profession = new Profession
        {
            Name = canonical,
            Description = ai.Description,
            IsAiGenerated = true
        };

        var cleaned = ai.Skills
            .Where(s => !string.IsNullOrWhiteSpace(s.Name))
            .GroupBy(s => s.Name.Trim().ToLowerInvariant())
            .Select(g => new { Name = g.First().Name.Trim(), Level = Math.Clamp(g.Max(x => x.RequiredLevel), 0, 100) })
            .Take(15)
            .ToList();

        var lowered = cleaned.Select(c => c.Name.ToLowerInvariant()).ToList();
        var skills = await db.Skills.Where(s => lowered.Contains(s.Name.ToLower())).ToListAsync(ct);

        foreach (var item in cleaned)
        {
            var skill = skills.FirstOrDefault(s => s.Name.Equals(item.Name, StringComparison.OrdinalIgnoreCase));
            if (skill is null)
            {
                skill = new Skill { Name = item.Name };
                db.Skills.Add(skill);
                skills.Add(skill);
            }
            profession.Skills.Add(new ProfessionSkill { Skill = skill, RequiredLevel = item.Level });
        }

        db.Professions.Add(profession);
        await db.SaveChangesAsync(ct);
        return profession;
    }

    public Task<Profession?> FindByNameAsync(string name, CancellationToken ct) =>
        db.Professions
            .Include(p => p.Skills).ThenInclude(ps => ps.Skill)
            .FirstOrDefaultAsync(p => p.Name.ToLower() == name.ToLower(), ct);

    public static ProfessionDto ToDto(Profession p) => new(
        p.Id, p.Name, p.Description, p.IsAiGenerated,
        p.Skills
            .OrderByDescending(s => s.RequiredLevel)
            .Select(s => new ProfessionSkillDto(s.Skill.Name, s.RequiredLevel))
            .ToList());

    private const string SystemPrompt = """
        You are a labor market expert. The user gives the name of a profession (in any language).
        Return the key skills an entry-level/junior specialist needs for this profession in 2026.

        Return ONLY valid JSON:
        {
          "name": "Standard English profession name, e.g. Data Analyst",
          "description": "One sentence in English describing the profession",
          "skills": [ { "name": "SQL", "requiredLevel": 0-100 } ]
        }

        Rules:
        - 8 to 15 skills: technical skills, tools, and 2-3 important soft skills.
        - Skill names: short, standard English names (e.g. "Python", "Excel", "Figma", "Communication").
        - requiredLevel: level needed for a junior position (70+ = core skill, 40-60 = useful).
        - If the input is not a real profession, return { "name": "", "description": "", "skills": [] }.
        """;
}