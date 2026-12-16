using CareerPath.Api.Data;
using CareerPath.Api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace CareerPath.Api.Services;

public class PortfolioService(GeminiService gemini, AppDbContext db)
{
    private const string SystemPrompt = """
                                        You are a career mentor who helps juniors in Azerbaijan build a portfolio that gets them hired.
                                        Suggest realistic portfolio projects for the given profession.
                                        Rules:
                                        - Every project must be work that a real junior in THIS profession does in their job.
                                          The profession decides the project type, NOT the candidate's skills.
                                          Never turn a non-IT profession into a software development project
                                          (an accountant builds financial reports in Excel, not a web app).
                                        - "skills" must be skills of the profession itself (for an accountant: Excel, Financial Reporting, Taxation, IFRS, 1C).
                                        - Use the candidate's skills only to choose focus and difficulty: target skills of the profession
                                          where the candidate's level is low or missing.
                                        - Order projects from easier to harder: level "beginner", "intermediate", "advanced".
                                        - Prefer real-life local context (Azerbaijani businesses, banks, e-services, education, tourism) when it fits.
                                        - Use only free tools. The project must be doable alone in 1-6 weeks.
                                        - If a typical tool of the profession is paid (e.g. 1C), suggest a free alternative or a free trial/demo version.
                                        - Deliverables must fit the profession: GitHub repo + README for IT, Excel/Power BI file for finance and data,
                                          Figma case study for design, report or presentation for management, etc.
                                        - 4-7 tasks per project, each a concrete action.
                                        - Write all texts in the requested language. Keep skill names in English.
                                        - Use only the alphabet of the requested language (Azerbaijani Latin, English or Russian Cyrillic). No other scripts.
                                        - If the profession is not a real profession, return {"projects":[]}.
                                        Return ONLY JSON:
                                        {"projects":[{"title":"...","level":"beginner|intermediate|advanced","description":"2-3 sentences",
                                        "skills":["..."],"estimatedWeeks":2,
                                        "tasks":[{"step":1,"title":"...","description":"1-2 sentences"}],
                                        "deliverables":["..."],"whyItMatters":"1-2 sentences: why an employer will value it"}]}
                                        """;

    public async Task<PortfolioResponse> GenerateAsync(
        string userId, string profession, int count, string lang, CancellationToken ct)
    {
        count = Math.Clamp(count, 1, 5);

        var skills = await db.UserSkills
            .Where(us => us.UserId == userId)
            .OrderByDescending(us => us.Level)
            .Select(us => new { us.Skill.Name, us.Level })
            .Take(25)
            .ToListAsync(ct);

        var skillsText = skills.Count == 0
            ? "unknown"
            : string.Join(", ", skills.Select(s => $"{s.Name} ({s.Level})"));

        var language = LanguageName(lang);
        var prompt = $"""
                      RESPONSE LANGUAGE: {language}. Write every text field in {language},
                      even though the profession and skill names are in English.
                      Profession: {profession}
                      Candidate skills with levels 0-100: {skillsText}
                      Number of projects: {count}
                      """;

        var result = await gemini.GenerateAsync<AiProjects>(SystemPrompt, prompt, ct);
        return new PortfolioResponse(profession, result?.Projects?.Take(count).ToList() ?? []);
    }

    private static string LanguageName(string lang) => lang switch
    {
        "en" => "English",
        "ru" => "Russian",
        _ => "Azerbaijani"
    };

    private record AiProjects(List<PortfolioProject>? Projects);
}