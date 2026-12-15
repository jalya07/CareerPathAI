using System.Text.Json;
using CareerPath.Api.Data;
using CareerPath.Api.DTOs;
using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Controllers;

/// <summary>Professions and their required skills</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfessionsController(AppDbContext db, ProfessionService professions) : ControllerBase
{
    /// <summary>List all known professions</summary>
    [HttpGet]
    public async Task<ActionResult<List<ProfessionDto>>> GetAll(CancellationToken ct)
    {
        var list = await db.Professions
            .Include(p => p.Skills).ThenInclude(ps => ps.Skill)
            .OrderBy(p => p.Name)
            .ToListAsync(ct);
        return Ok(list.Select(ProfessionService.ToDto));
    }

    /// <summary>Get the requirements of any profession (AI generates them the first time)</summary>
    /// <param name="name">Profession name in any language, e.g. "Data Analyst" or "data analitik"</param>
    /// <param name="ct"></param>
    [HttpGet("{name}")]
    [ProducesResponseType<ProfessionDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status502BadGateway)]
    public async Task<ActionResult<ProfessionDto>> Get(string name, CancellationToken ct)
    {
        try
        {
            var profession = await professions.GetOrCreateAsync(name, ct);
            return profession is null
                ? NotFound("Belə peşə tapılmadı")
                : Ok(ProfessionService.ToDto(profession));
        }
        catch (Exception ex) when (!ct.IsCancellationRequested && ex is HttpRequestException or JsonException or TaskCanceledException)
        {
            return StatusCode(StatusCodes.Status502BadGateway, "AI xidməti müvəqqəti əlçatan deyil");
        }
    }
}