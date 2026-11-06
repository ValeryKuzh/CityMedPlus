namespace Booking.Domain.Enums;

/// <summary>Откуда пришла запись.</summary>
public enum DbAppointmentSource
{
    /// <summary>Пациент записался на сайте.</summary>
    Online = 0,

    /// <summary>Записал менеджер (по телефону, из листа ожидания).</summary>
    Admin = 1,
}
