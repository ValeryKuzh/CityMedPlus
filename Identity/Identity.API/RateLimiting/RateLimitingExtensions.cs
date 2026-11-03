using System.Threading.RateLimiting;

namespace Identity.API.RateLimiting;

public static class RateLimitingExtensions
{
    /// <summary>
    /// Политика <see cref="AuthRateLimitPolicy"/>: фиксированное окно на IP-адрес, без очереди; превышение — 429.
    /// </summary>
    public static IServiceCollection AddAuthRateLimiting(this IServiceCollection services) =>
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.AddPolicy(AuthRateLimitPolicy.Name, context =>
                RateLimitPartition.GetFixedWindowLimiter(
                    context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                    _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = AuthRateLimitPolicy.PermitLimit,
                        Window = AuthRateLimitPolicy.Window,
                        QueueLimit = 0,
                    }));
        });
}
