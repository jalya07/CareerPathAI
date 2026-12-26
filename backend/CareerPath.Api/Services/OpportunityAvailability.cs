using CareerPath.Api.Models;

namespace CareerPath.Api.Services;

public enum AvailabilityStatus { AlwaysOpen, Open, OpeningSoon, Closed, Unknown }

/// <summary>Статус набора: открыт ли сейчас, когда закроется, когда откроется следующий</summary>
public record Availability(AvailabilityStatus Status, DateTime? OpensAt, DateTime? ClosesAt);

public static class OpportunityAvailability
{
    private const int SoonDays = 30;   // «скоро откроется» = меньше 30 дней

    public static Availability Calculate(Opportunity o, DateTime now)
    {
        var today = now.Date;

        // Проекты и волонтёрство без дедлайна
        if (o.IsAlwaysOpen)
            return new(AvailabilityStatus.AlwaysOpen, null, null);

        // 1) Точный дедлайн текущего набора, если известен и ещё не прошёл
        if (o.Deadline is DateTime deadline && deadline.Date >= today)
            return new(AvailabilityStatus.Open, null, deadline.Date);

        // 2) Обычное окно набора, повторяется каждый год
        if (o.OpensMonth is int om && o.ClosesMonth is int cm)
        {
            DateTime? nextOpen = null;

            // Смотрим окна прошлого, этого и следующего года
            // (окно может переходить через Новый год, например ноябрь → февраль)
            for (var year = today.Year - 1; year <= today.Year + 1; year++)
            {
                var start = SafeDate(year, om, o.OpensDay ?? 1);
                var endYear = cm < om ? year + 1 : year;
                var end = SafeDate(endYear, cm, o.ClosesDay ?? 31);

                if (today >= start && today <= end)
                    return new(AvailabilityStatus.Open, start, end);

                if (start > today && (nextOpen is null || start < nextOpen))
                    nextOpen = start;
            }

            if (nextOpen is DateTime next)
            {
                var status = (next - today).TotalDays <= SoonDays
                    ? AvailabilityStatus.OpeningSoon
                    : AvailabilityStatus.Closed;
                return new(status, next, null);
            }
        }

        // Нет ни дедлайна, ни окна: статус неизвестен
        return new(AvailabilityStatus.Unknown, null, null);
    }

    /// <summary>Дата без ошибок: 31 апреля превратится в 30 апреля</summary>
    private static DateTime SafeDate(int year, int month, int day) =>
        new(year, month, Math.Min(day, DateTime.DaysInMonth(year, month)), 0, 0, 0, DateTimeKind.Utc);
}