namespace Booking.Contracts.Appointments;

/// <summary>Откуда пришла запись.</summary>
public enum AppointmentSource
{
    /// <summary>С сайта.</summary>
    Online = 0,

    /// <summary>Записал менеджер.</summary>
    Admin = 1,
}
