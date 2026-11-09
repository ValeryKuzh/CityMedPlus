using Booking.Domain.Enums;

namespace Booking.Application.Waitlist.Services;

internal static class PreferredTimeExtensions
{
    private static readonly TimeOnly Noon = new(12, 0);
    private static readonly TimeOnly EveningStart = new(17, 0);

    /// <summary>Попадает ли время начала приёма в удобную пациенту часть дня.</summary>
    public static bool Fits(this DbPreferredTime preferred, DateTime startAt)
    {
        var time = TimeOnly.FromDateTime(startAt);
        return preferred switch
        {
            DbPreferredTime.Morning => time < Noon,
            DbPreferredTime.Day => time >= Noon && time < EveningStart,
            DbPreferredTime.Evening => time >= EveningStart,
            _ => true,
        };
    }
}
