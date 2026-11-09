namespace Booking.Contracts.Analytics.Responses;

/// <summary>Загрузка смен, начавшихся в периоде.</summary>
public record AnalyticsLoadSummary
{
    public required int ShiftMinutes { get; init; }

    public required int BookedMinutes { get; init; }

    /// <summary>Доля занятого времени, 0..100.</summary>
    public required int Percent { get; init; }
}
