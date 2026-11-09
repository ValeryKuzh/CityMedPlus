namespace Booking.Domain.Enums;

/// <summary>Откуда пришла запись.</summary>
public enum DbAppointmentSource
{
    /// <summary>Пациент записался на сайте.</summary>
    Online = 0,

    /// <summary>Записал менеджер (по телефону, по заявке).</summary>
    Admin = 1,
}
