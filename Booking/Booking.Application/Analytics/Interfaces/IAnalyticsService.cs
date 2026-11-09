using Booking.Contracts.Analytics.Requests;
using Booking.Contracts.Analytics.Responses;

namespace Booking.Application.Analytics.Interfaces;

/// <summary>Аналитика для главной страницы админки.</summary>
public interface IAnalyticsService
{
    /// <summary>Сводка по заявкам, записям и загрузке смен за период.</summary>
    /// <exception cref="Shared.Application.Exceptions.ValidationException">Конец периода раньше начала или период длиннее 366 дней.</exception>
    Task<AnalyticsOverviewResponse> GetOverviewAsync(GetAnalyticsOverviewRequest request, CancellationToken cancellationToken = default);
}
