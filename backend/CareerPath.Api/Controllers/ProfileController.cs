using System.Security.Claims;
using System.Text.Json;
using CareerPath.Api.Data;
using CareerPath.Api.DTOs;
using CareerPath.Api.Models;
using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Controllers;

/// <summary>My profile: skills, career matches and skill gaps</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfileController(
    AppDbContext db,
    UserManager<AppUser> userManager,
    ProfessionService professions,
    ILogger<ProfileController> logger) : ControllerBase
{
    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    /// <summary>My skills (from CV and added manually)</summary>
    [HttpGet("skills")]
    public async Task<ActionResult<List<UserSkillDto>>> GetSkills(CancellationToken ct)
    {
        var skills = await db.UserSkills
            .Where(us => us.UserId == UserId)
            .OrderByDescending(us => us.Level)
            .Select(us => new UserSkillDto(us.Skill.Name, us.Level, us.Source))
            .ToListAsync(ct);
        return Ok(skills);
    }

    /// <summary>Set my target profession (any profession, AI defines its requirements)</summary>
    [HttpPut("target")]
    [ProducesResponseType<ProfessionDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProfessionDto>> SetTarget(SetTargetRequest request, CancellationToken ct)
    {
        try
        {
            var profession = await professions.GetOrCreateAsync(request.Name, ct);
            if (profession is null) return NotFound("Belə peşə tapılmadı");

            var user = await userManager.FindByIdAsync(UserId);
            if (user is null) return NotFound();

            user.TargetProfession = profession.Name;
            await userManager.UpdateAsync(user);

            return Ok(ProfessionService.ToDto(profession));
        }
        catch (Exception ex) when (!ct.IsCancellationRequested && ex is HttpRequestException or JsonException or TaskCanceledException)
        {
            return StatusCode(StatusCodes.Status502BadGateway, "AI xidməti müvəqqəti əlçatan deyil");
        }
    }

    /// <summary>Profile overview: completion, skills, top career matches and skill gaps</summary>
    [HttpGet("overview")]
    [ProducesResponseType<ProfileOverviewDto>(StatusCodes.Status200OK)]
    public async Task<ActionResult<ProfileOverviewDto>> Overview(CancellationToken ct)
    {
        var user = await userManager.FindByIdAsync(UserId);
        if (user is null) return NotFound();

        // 1. Навыки пользователя
        var skills = await db.UserSkills
            .Where(us => us.UserId == UserId)
            .Include(us => us.Skill)
            .ToListAsync(ct);
        var skillMap = skills.ToDictionary(s => s.Skill.Name.ToLowerInvariant(), s => s.Level);

        // 2. Последний проанализированный CV
        var cvs = await db.CvDocuments
            .Where(c => c.UserId == UserId)
            .OrderByDescending(c => c.UploadedAt)
            .ToListAsync(ct);
        var analyzedCv = cvs.FirstOrDefault(c => c.AnalysisJson != null);

        // 3. Какие профессии сравниваем: целевая + предложенные AI по CV
        var names = new List<string>();
        if (!string.IsNullOrWhiteSpace(user.TargetProfession))
            names.Add(user.TargetProfession);
        if (analyzedCv is not null)
        {
            var analysis = CvAnalysisService.Deserialize(analyzedCv.AnalysisJson!);
            if (analysis is not null)
                names.AddRange(analysis.SuggestedProfessions.Select(p => p.Name));
        }

        // 4. Считаем совпадение для каждой
        var matches = new List<ProfessionMatchDto>();
        foreach (var name in names.Distinct(StringComparer.OrdinalIgnoreCase).Take(5))
        {
            try
            {
                var profession = await professions.GetOrCreateAsync(name, ct);
                if (profession is not null &&
                    !matches.Any(m => m.Name.Equals(profession.Name, StringComparison.OrdinalIgnoreCase)))
                {
                    matches.Add(MatchCalculator.Calculate(profession, skillMap));
                }
            }
            catch (Exception ex) when (!ct.IsCancellationRequested && ex is HttpRequestException or JsonException or TaskCanceledException)
            {
                // Если AI не ответил по одной профессии, остальные всё равно показываем
                logger.LogWarning(ex, "Could not load profession {Name}", name);
            }
        }

        var targetMatch = user.TargetProfession is null
            ? null
            : matches.FirstOrDefault(m => m.Name.Equals(user.TargetProfession, StringComparison.OrdinalIgnoreCase));

        // 5. Заполненность профиля
        var completion = 0;
        if (!string.IsNullOrWhiteSpace(user.FullName)) completion += 10;
        if (cvs.Count > 0) completion += 25;
        if (analyzedCv is not null) completion += 25;
        if (skills.Count >= 5) completion += 20;
        if (!string.IsNullOrWhiteSpace(user.TargetProfession)) completion += 20;

        return Ok(new ProfileOverviewDto(
            completion,
            user.TargetProfession,
            skills.OrderByDescending(s => s.Level)
                  .Select(s => new UserSkillDto(s.Skill.Name, s.Level, s.Source))
                  .ToList(),
            matches.OrderByDescending(m => m.MatchPercent).ToList(),
            targetMatch));
    }
}