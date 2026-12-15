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

/// <summary>Courses, certificates and learning plan with cost</summary>
[ApiController]
[Route("api/[controller]")]
public class CoursesController(
    AppDbContext db,
    UserManager<AppUser> userManager,
    ProfessionService professions) : ControllerBase
{
    /// <summary>Course catalog with filters</summary>
    /// <param name="skill">Filter by skill, e.g. "SQL"</param>
    /// <param name="free">true = only free, false = only paid</param>
    /// <param name="type">Course, Certificate or Bootcamp</param>
    /// <param name="ct"></param>
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<CourseDto>>> GetAll(
        [FromQuery] string? skill, [FromQuery] bool? free, [FromQuery] CourseType? type, CancellationToken ct)
    {
        var query = db.Courses.Include(c => c.Skills).ThenInclude(cs => cs.Skill).AsQueryable();

        if (!string.IsNullOrWhiteSpace(skill))
            query = query.Where(c => c.Skills.Any(s => s.Skill.Name.ToLower() == skill.ToLower()));
        if (free is not null)
            query = free.Value
                ? query.Where(c => c.PricingType == PricingType.Free)
                : query.Where(c => c.PricingType != PricingType.Free);
        if (type is not null)
            query = query.Where(c => c.Type == type);

        var courses = await query.OrderBy(c => c.PriceAzn).ThenBy(c => c.Title).ToListAsync(ct);
        return Ok(courses.Select(ToDto));
    }

    /// <summary>My learning plan: courses for my skill gaps and total cost in AZN</summary>
    /// <param name="profession">Profession name. If empty, my target profession is used</param>
    /// <param name="ct"></param>
    [HttpGet("plan")]
    [Authorize]
    [ProducesResponseType<LearningPlanDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<LearningPlanDto>> GetPlan([FromQuery] string? profession, CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var user = await userManager.FindByIdAsync(userId);
        if (user is null) return NotFound();

        var professionName = string.IsNullOrWhiteSpace(profession) ? user.TargetProfession : profession;
        if (string.IsNullOrWhiteSpace(professionName))
            return BadRequest("Əvvəlcə hədəf peşəni seçin");

        Profession? prof;
        try
        {
            prof = await professions.GetOrCreateAsync(professionName, ct);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested && ex is HttpRequestException or JsonException or TaskCanceledException)
        {
            return StatusCode(StatusCodes.Status502BadGateway, "AI xidməti müvəqqəti əlçatan deyil");
        }
        if (prof is null) return NotFound("Belə peşə tapılmadı");

        // 1. Пробелы в навыках
        var skillMap = await db.UserSkills
            .Where(us => us.UserId == userId)
            .Select(us => new { us.Skill.Name, us.Level })
            .ToDictionaryAsync(x => x.Name.ToLower(), x => x.Level, ct);

        var match = MatchCalculator.Calculate(prof, skillMap);
        var gaps = match.Gaps.Take(6).ToList();

        // 2. Для каждого пробела: лучший бесплатный и лучший платный вариант
        var courses = await db.Courses.Include(c => c.Skills).ThenInclude(cs => cs.Skill).ToListAsync(ct);

        var items = new List<SkillPlanItem>();
        var freePlan = new List<Course>();
        var certifiedPlan = new List<Course>();
        var withoutCourses = new List<string>();

        foreach (var gap in gaps)
        {
            var related = courses
                .Where(c => c.Skills.Any(s => s.Skill.Name.Equals(gap.SkillName, StringComparison.OrdinalIgnoreCase)))
                .ToList();

            var freeOption = related.Where(c => c.IsFree).OrderBy(c => c.DurationWeeks).FirstOrDefault();
            var paidOption = related.Where(c => !c.IsFree).OrderBy(c => c.TotalCostAzn).FirstOrDefault();

            if (freeOption is null && paidOption is null)
            {
                withoutCourses.Add(gap.SkillName);
                continue;
            }

            items.Add(new SkillPlanItem(gap.SkillName, gap.CurrentLevel, gap.RequiredLevel,
                freeOption is null ? null : ToDto(freeOption),
                paidOption is null ? null : ToDto(paidOption)));

            freePlan.Add(freeOption ?? paidOption!);
            certifiedPlan.Add(paidOption ?? freeOption!);
        }

        return Ok(new LearningPlanDto(
            prof.Name,
            match.MatchPercent,
            items,
            Summarize(freePlan),
            Summarize(certifiedPlan),
            withoutCourses));
    }

    /// <summary>Итог плана: один курс может закрывать несколько навыков, поэтому считаем без повторов</summary>
    private static PlanCost Summarize(List<Course> chosen)
    {
        var distinct = chosen.DistinctBy(c => c.Id).ToList();
        return new PlanCost(
            distinct.Sum(c => c.TotalCostAzn),
            distinct.Sum(c => c.DurationWeeks),
            distinct.Count);
    }

    private static CourseDto ToDto(Course c) => new(
        c.Id, c.Title, c.Provider, c.Url,
        c.Type.ToString(), c.PricingType.ToString(), c.PriceAzn, c.TotalCostAzn, c.IsFree,
        c.DurationWeeks, c.IsOnline, c.City,
        c.Skills.Select(s => s.Skill.Name).ToList());
}