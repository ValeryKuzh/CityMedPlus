using System.Threading.RateLimiting;

namespace Booking.API.RateLimiting;

public static class RateLimitingExtensions
{
    /// <summary>
    /// Политики <see cref="BookingRateLimitPolicy"/>: фиксированное окно на IP-адрес, без очереди; превышение — 429.
    /// </summary>
    public static IServiceCollection AddBookingRateLimiting(this IServiceCollection services) =>
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.AddPolicy(BookingRateLimitPolicy.Write, context => Limiter(
                context, BookingRateLimitPolicy.WritePermitLimit, BookingRateLimitPolicy.WriteWindow));
            options.AddPolicy(BookingRateLimitPolicy.Read, context => Limiter(
                context, BookingRateLimitPolicy.ReadPermitLimit, BookingRateLimitPolicy.ReadWindow));
        });

    private static RateLimitPartition<string> Limiter(HttpContext context, int permitLimit, TimeSpan window) =>
        RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions { PermitLimit = permitLimit, Window = window, QueueLimit = 0 });
}
