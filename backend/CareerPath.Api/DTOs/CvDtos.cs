namespace CareerPath.Api.DTOs;

public record CvUploadResponse(Guid Id, string FileName, int TextLength, DateTime UploadedAt);

public record CvListItem(Guid Id, string FileName, DateTime UploadedAt, bool IsAnalyzed);