namespace CareerPath.Api.DTOs;

public record OpportunityDto(
    int Id, string Title, string Organization, string Type, string Url,
    string Location, bool IsRemote, bool IsPaid, DateTime? Deadline,
    string Description, List<string> Skills,
    string Availability, DateTime? OpensAt, DateTime? ClosesAt, DateTime? LastCheckedAt);

/// <summary>Возможность + насколько она подходит пользователю</summary>
public record OpportunityMatchDto(
    OpportunityDto Opportunity,
    int MatchPercent,
    List<string> MatchingSkills,
    List<string> MissingSkills);