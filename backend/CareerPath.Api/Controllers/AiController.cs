using CareerPath.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CareerPath.Api.Controllers;

/// <summary>AI health check</summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AiController(GeminiService gemini) : ControllerBase
{
    /// <summary>Check that the AI service is connected</summary>
    [HttpGet("ping")]
    public async Task<IActionResult> Ping(CancellationToken ct)
    {
        var json = await gemini.GenerateJsonAsync(
            "You are a health check. Reply only with JSON: {\"status\":\"ok\",\"message\":\"<short greeting in Azerbaijani>\"}",
            "ping", ct);
        return Content(json, "application/json");
    }
}