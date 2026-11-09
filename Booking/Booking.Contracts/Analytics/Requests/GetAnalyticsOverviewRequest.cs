namespace Booking.Contracts.Analytics.Requests;

/// <summary>Период сводки по клинике (даты клиники, включительно, не длиннее 366 дней).</summary>
public record GetAnalyticsOverviewRequest
{
    /// <summary>Первый день периода; по умолчанию — 29 дней до конца периода.</summary>
    public DateOnly? From { get; init; }

    /// <summary>Последний день периода; по умолчанию — сегодня.</summary>
    public DateOnly? To { get; init; }
}
