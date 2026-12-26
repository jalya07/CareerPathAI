using System.Security.Claims;
using CareerPath.Api.Data;
using CareerPath.Api.DTOs;
using CareerPath.Api.Models;
using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Controllers;

/// <summary>Internships, jobs, projects and volunteering</summary>
[ApiController]
[Route("api/[controller]")]
public class OpportunitiesController(AppDbContext db) : ControllerBase
{
    /// <summary>All opportunities with filters</summary>
    /// <param name="type">Internship, Job, Volunteering or Project</param>
    /// <param name="remote">true = only online/remote</param>
    /// <param name="ct"></param>
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<OpportunityDto>>> GetAll(
        [FromQuery] OpportunityType? type, [FromQuery] bool? remote, CancellationToken ct)
    {
        var query = db.Opportunities.Include(o => o.Skills).ThenInclude(os => os.Skill).AsQueryable();

        if (type is not null) query = query.Where(o => o.Type == type);
        if (remote is not null) query = query.Where(o => o.IsRemote == remote);

        var list = await query.OrderBy(o => o.Type).ThenBy(o => o.Organization).ToListAsync(ct);
        return Ok(list.Select(ToDto));
    }

    /// <summary>Where should I apply? Opportunities sorted by how well they match my skills</summary>
    /// <param name="type">Optional filter: Internship, Job, Volunteering or Project</param>
    /// <param name="ct"></param>
    [HttpGet("recommended")]
    [Authorize]
    public async Task<ActionResult<List<OpportunityMatchDto>>> GetRecommended(
        [FromQuery] OpportunityType? type, CancellationToken ct, [FromQuery] int limit = 10)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;

        // Навыки пользователя (уровень 30+ считаем «есть»)
        var mySkills = (await db.UserSkills
                .Where(us => us.UserId == userId && us.Level >= 30)
                .Select(us => us.Skill.Name.ToLower())
                .ToListAsync(ct))
            .ToHashSet();

        var query = db.Opportunities.Include(o => o.Skills).ThenInclude(os => os.Skill).AsQueryable();
        if (type is not null) query = query.Where(o => o.Type == type);
        var opportunities = await query.ToListAsync(ct);

        var result = opportunities
            .Select(o =>
            {
                var required = o.Skills.Select(s => s.Skill.Name).ToList();
                var matching = required.Where(s => mySkills.Contains(s.ToLower())).ToList();
                var missing = required.Except(matching).ToList();
                var percent = required.Count == 0 ? 0 : (int)Math.Round(100.0 * matching.Count / required.Count);
                return new OpportunityMatchDto(ToDto(o), percent, matching, missing);
            })
            .OrderByDescending(m => m.MatchPercent)
            .ThenBy(m => m.MissingSkills.Count)
            .Take(Math.Clamp(limit, 1, 50))
            .ToList();

        return Ok(result);
    }

    private static OpportunityDto ToDto(Opportunity o)
    {
        var a = OpportunityAvailability.Calculate(o, DateTime.UtcNow);
        return new(
            o.Id, o.Title, o.Organization, o.Type.ToString(), o.Url,
            o.Location, o.IsRemote, o.IsPaid, o.Deadline, o.Description,
            o.Skills.Select(s => s.Skill.Name).ToList(),
            a.Status.ToString(), a.OpensAt, a.ClosesAt, o.LastCheckedAt);
    }
}