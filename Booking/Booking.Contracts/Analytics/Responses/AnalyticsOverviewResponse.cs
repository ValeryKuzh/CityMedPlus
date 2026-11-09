namespace Booking.Contracts.Analytics.Responses;

/// <summary>Сводка для главной страницы админки за период.</summary>
public record AnalyticsOverviewResponse
{
    public required DateOnly From { get; init; }

    public required DateOnly To { get; init; }

    public required AnalyticsRequestsSummary Requests { get; init; }

    public required AnalyticsAppointmentsSummary Appointments { get; init; }

    public required AnalyticsLoadSummary Load { get; init; }

    /// <summary>По одному элементу на каждый день периода, в том числе с нулями.</summary>
    public required IReadOnlyList<AnalyticsDayPoint> ByDay { get; init; }

    /// <summary>Специалисты со сменой или записью в периоде, сначала самые загруженные.</summary>
    public required IReadOnlyList<AnalyticsDoctorRow> ByDoctor { get; init; }

    /// <summary>До пяти услуг с наибольшим числом заявок и записей.</summary>
    public required IReadOnlyList<AnalyticsServiceRow> TopServices { get; init; }
}
