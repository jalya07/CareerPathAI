using System.ComponentModel.DataAnnotations;

namespace CareerPath.Api.DTOs;

public class PortfolioRequest
{
    /// <summary>Profession name. If empty, the user's target profession is used</summary>
    [MaxLength(150)]
    public string? Profession { get; set; }

    [Range(1, 5)]
    public int Count { get; set; } = 3;

    public string Lang { get; set; } = "az";
}

public record PortfolioTask(int Step, string Title, string Description);

public record PortfolioProject(
    string Title,
    string Level,
    string Description,
    List<string> Skills,
    int EstimatedWeeks,
    List<PortfolioTask> Tasks,
    List<string> Deliverables,
    string WhyItMatters);

public record PortfolioResponse(string Profession, List<PortfolioProject> Projects);