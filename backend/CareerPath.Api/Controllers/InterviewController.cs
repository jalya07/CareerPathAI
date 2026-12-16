using System.Security.Claims;
using System.Text.Json;
using CareerPath.Api.Data;
using CareerPath.Api.DTOs;
using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Controllers;

/// <summary>AI Interview Coach: questions, answer evaluation and progress</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InterviewController(
    InterviewService interview,
    AppDbContext db,
    ILogger<InterviewController> logger) : ControllerBase
{
    private const string AiError = "AI xidməti müvəqqəti əlçatan deyil. Bir az sonra yenidən cəhd edin.";

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    /// <summary>Generate interview questions for a profession (or for my target profession)</summary>
    [HttpPost("questions")]
    [ProducesResponseType<InterviewQuestionsResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status502BadGateway)]
    public async Task<ActionResult<InterviewQuestionsResponse>> Questions(InterviewQuestionsRequest req, CancellationToken ct)
    {
        var profession = req.Profession?.Trim();
        if (string.IsNullOrWhiteSpace(profession))
            profession = await db.Users.Where(u => u.Id == UserId).Select(u => u.TargetProfession).FirstOrDefaultAsync(ct);

        if (string.IsNullOrWhiteSpace(profession))
            return BadRequest(new { message = "Peşə seçilməyib. Profildə hədəf peşəni seçin və ya peşə adını yazın." });

        try
        {
            var result = await interview.GenerateQuestionsAsync(UserId, profession, req.Count, req.Lang, ct);
            if (result.Questions.Count == 0)
                return BadRequest(new { message = "Bu peşə üzrə sual tapılmadı. Peşə adını yoxlayın." });
            return Ok(result);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested && ex is HttpRequestException or JsonException or TaskCanceledException)
        {
            logger.LogWarning(ex, "Interview questions generation failed");
            return StatusCode(StatusCodes.Status502BadGateway, new { message = AiError });
        }
    }

    /// <summary>Evaluate my answer: score 0–10, feedback and a sample answer</summary>
    [HttpPost("evaluate")]
    [ProducesResponseType<AnswerEvaluation>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status502BadGateway)]
    public async Task<ActionResult<AnswerEvaluation>> Evaluate(EvaluateAnswerRequest req, CancellationToken ct)
    {
        try
        {
            return Ok(await interview.EvaluateAsync(UserId, req, ct));
        }
        catch (Exception ex) when (!ct.IsCancellationRequested && ex is HttpRequestException or JsonException or TaskCanceledException)
        {
            logger.LogWarning(ex, "Interview answer evaluation failed");
            return StatusCode(StatusCodes.Status502BadGateway, new { message = AiError });
        }
    }

    /// <summary>My interview progress and readiness percent</summary>
    [HttpGet("progress")]
    [ProducesResponseType<InterviewProgressDto>(StatusCodes.Status200OK)]
    public async Task<ActionResult<InterviewProgressDto>> Progress(CancellationToken ct)
        => Ok(await interview.GetProgressAsync(UserId, ct));
}