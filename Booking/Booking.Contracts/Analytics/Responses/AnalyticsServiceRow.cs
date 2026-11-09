namespace Booking.Contracts.Analytics.Responses;

/// <summary>Спрос на услугу в периоде.</summary>
public record AnalyticsServiceRow
{
    public required int ServiceId { get; init; }

    public required string ServiceTitle { get; init; }

    public required int Requests { get; init; }

    public required int Appointments { get; init; }
}
