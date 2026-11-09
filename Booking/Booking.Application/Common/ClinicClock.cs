using Microsoft.Extensions.Options;

namespace Booking.Application.Common;

/// <inheritdoc />
internal class ClinicClock : IClinicClock
{
    private readonly TimeProvider _timeProvider;
    private readonly TimeZoneInfo _timeZone;

    public ClinicClock(TimeProvider timeProvider, IOptions<BookingOptions> options)
    {
        _timeProvider = timeProvider;
        _timeZone = ResolveTimeZone(options.Value.TimeZone);
    }

    public DateTime UtcNow => _timeProvider.GetUtcNow().UtcDateTime;

    public DateTime Now => DateTime.SpecifyKind(TimeZoneInfo.ConvertTimeFromUtc(UtcNow, _timeZone), DateTimeKind.Unspecified);

    public DateTime ToLocal(DateTime utc) =>
        DateTime.SpecifyKind(TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utc, DateTimeKind.Utc), _timeZone), DateTimeKind.Unspecified);

    public DateOnly Today => DateOnly.FromDateTime(Now);

    private static TimeZoneInfo ResolveTimeZone(string id)
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById(id);
        }
        catch (TimeZoneNotFoundException)
        {
            // В образе без базы часовых поясов — Минск круглый год UTC+3
            return TimeZoneInfo.CreateCustomTimeZone(id, TimeSpan.FromHours(3), id, id);
        }
    }
}
