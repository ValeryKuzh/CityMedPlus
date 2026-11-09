namespace Booking.Contracts.Waitlist;

/// <summary>Статус заявки пациента.</summary>
public enum WaitlistStatus
{
    /// <summary>В брони: пациент согласен подождать, ему предложат время, когда оно появится.</summary>
    Reserve = 0,

    /// <summary>Пациента записали.</summary>
    Booked = 1,

    /// <summary>Закрыта без записи.</summary>
    Cancelled = 2,

    /// <summary>Новая заявка с сайта: нужно перезвонить и согласовать время.</summary>
    New = 3,
}
