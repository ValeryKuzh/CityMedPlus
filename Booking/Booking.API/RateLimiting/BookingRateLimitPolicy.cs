namespace Booking.API.RateLimiting;

/// <summary>
/// Ограничение частоты запросов с одного IP-адреса — первая линия защиты от накруток записи.
/// </summary>
public static class BookingRateLimitPolicy
{
    /// <summary>Запись и лист ожидания: несколько попыток за 10 минут.</summary>
    public const string Write = "booking-write";

    /// <summary>Подбор свободного времени.</summary>
    public const string Read = "booking-read";

    public const int WritePermitLimit = 5;

    public static readonly TimeSpan WriteWindow = TimeSpan.FromMinutes(10);

    public const int ReadPermitLimit = 60;

    public static readonly TimeSpan ReadWindow = TimeSpan.FromMinutes(1);
}
