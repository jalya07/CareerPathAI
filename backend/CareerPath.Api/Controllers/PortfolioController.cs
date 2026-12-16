using System.Security.Claims;
using System.Text.Json;
using CareerPath.Api.Data;
using CareerPath.Api.DTOs;
using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Controllers;

/// <summary>AI portfolio project generator: experience tasks for your target profession</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PortfolioController(
    PortfolioService portfolio,
    AppDbContext db,
    ILogger<PortfolioController> logger) : ControllerBase
{
    /// <summary>Generate portfolio projects with step-by-step tasks</summary>
    [HttpPost("projects")]
    [ProducesResponseType<PortfolioResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status502BadGateway)]
    public async Task<ActionResult<PortfolioResponse>> Projects(PortfolioRequest req, CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;

        var profession = req.Profession?.Trim();
        if (string.IsNullOrWhiteSpace(profession))
            profession = await db.Users.Where(u => u.Id == userId).Select(u => u.TargetProfession).FirstOrDefaultAsync(ct);

        if (string.IsNullOrWhiteSpace(profession))
            return BadRequest(new { message = "Peşə seçilməyib. Profildə hədəf peşəni seçin və ya peşə adını yazın." });

        try
        {
            var result = await portfolio.GenerateAsync(userId, profession, req.Count, req.Lang, ct);
            if (result.Projects.Count == 0)
                return BadRequest(new { message = "Bu peşə üzrə layihə tapılmadı. Peşə adını yoxlayın." });
            return Ok(result);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested && ex is HttpRequestException or JsonException or TaskCanceledException)
        {
            logger.LogWarning(ex, "Portfolio generation failed");
            return StatusCode(StatusCodes.Status502BadGateway,
                new { message = "AI xidməti müvəqqəti əlçatan deyil. Bir az sonra yenidən cəhd edin." });
        }
    }
}