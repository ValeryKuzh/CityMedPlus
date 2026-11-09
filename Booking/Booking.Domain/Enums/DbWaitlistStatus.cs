namespace Booking.Domain.Enums;

/// <summary>Статус заявки пациента.</summary>
public enum DbWaitlistStatus
{
    /// <summary>В брони: пациент согласен подождать, ему предложат время, когда оно появится.</summary>
    Reserve = 0,

    /// <summary>Пациента записали.</summary>
    Booked = 1,

    /// <summary>Заявка закрыта без записи (передумал, не дозвонились).</summary>
    Cancelled = 2,

    /// <summary>Новая заявка с сайта: нужно перезвонить и согласовать время.</summary>
    New = 3,
}
