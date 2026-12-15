using CareerPath.Api.DTOs;
using CareerPath.Api.Models;

namespace CareerPath.Api.Services;

/// <summary>Считает, насколько навыки пользователя подходят профессии. Чистая математика, без AI.</summary>
public static class MatchCalculator
{
    /// <param name="profession">Профессия с навыками (Include Skills)</param>
    /// <param name="userSkills">Навыки пользователя: имя в нижнем регистре → уровень</param>
    public static ProfessionMatchDto Calculate(Profession profession, Dictionary<string, int> userSkills)
    {
        double totalWeight = 0;
        double achieved = 0;
        var gaps = new List<SkillGapDto>();

        foreach (var ps in profession.Skills)
        {
            var required = Math.Max(ps.RequiredLevel, 1);
            userSkills.TryGetValue(ps.Skill.Name.ToLowerInvariant(), out var current);

            totalWeight += required;
            achieved += Math.Min(current, required);

            if (current < required)
                gaps.Add(new SkillGapDto(ps.Skill.Name, current, ps.RequiredLevel));
        }

        var percent = totalWeight == 0 ? 0 : (int)Math.Round(achieved / totalWeight * 100);

        var keySkills = profession.Skills
            .OrderByDescending(s => s.RequiredLevel)
            .Take(3)
            .Select(s => s.Skill.Name)
            .ToList();

        // Самые большие пробелы — первыми
        var sortedGaps = gaps
            .OrderByDescending(g => g.RequiredLevel - g.CurrentLevel)
            .ToList();

        return new ProfessionMatchDto(profession.Name, percent, keySkills, sortedGaps);
    }
}