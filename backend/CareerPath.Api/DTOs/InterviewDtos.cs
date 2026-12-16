using System.ComponentModel.DataAnnotations;

namespace CareerPath.Api.DTOs;

public class InterviewQuestionsRequest
{
    /// <summary>Profession name. If empty, the user's target profession is used</summary>
    [MaxLength(150)]
    public string? Profession { get; set; }

    [Range(3, 10)]
    public int Count { get; set; } = 5;

    public string Lang { get; set; } = "az";
}

public record InterviewQuestion(string Question, string Type, string Skill, string Tip);

public record InterviewQuestionsResponse(string Profession, List<InterviewQuestion> Questions);

public class EvaluateAnswerRequest
{
    [Required, MaxLength(150)]
    public string Profession { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string Question { get; set; } = string.Empty;

    [Required, MinLength(10, ErrorMessage = "Cavab çox qısadır"), MaxLength(3000)]
    public string Answer { get; set; } = string.Empty;

    public string Lang { get; set; } = "az";
}

public record AnswerEvaluation(
    int Score,
    string Feedback,
    List<string> Strengths,
    List<string> Improvements,
    string SampleAnswer);

public record InterviewAttemptDto(int Id, string Profession, string Question, int Score, DateTime CreatedAt);

public record InterviewProgressDto(
    int TotalAttempts,
    double AverageScore,
    int ReadinessPercent,
    List<InterviewAttemptDto> Recent);