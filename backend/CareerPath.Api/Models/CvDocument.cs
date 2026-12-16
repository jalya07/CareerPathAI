namespace CareerPath.Api.Models;

public class CvDocument
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string UserId { get; set; } = string.Empty;
    public AppUser User { get; set; } = null!;

    public string OriginalFileName { get; set; } = string.Empty;
    public string StoredFileName { get; set; } = string.Empty; // случайное имя на диске
    public string? ExtractedText { get; set; }
    public string? AnalysisJson { get; set; }                  // ответ AI
    
    public string? AnalysisLanguage { get; set; }              // az / en / ru
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
}