namespace Booking.Persistence;

/// <summary>
/// Ограничения PostgreSQL, которые физически не дают пересечься сменам и записям
/// (EF Core их не моделирует — создаются SQL в миграции).
/// </summary>
internal static class ExclusionConstraints
{
    public const string ShiftDoctorTime = "ex_db_shift_doctor_time";
    public const string ShiftRoomTime = "ex_db_shift_room_time";
    public const string AppointmentDoctorTime = "ex_db_appointment_doctor_time";

    /// <summary>SQL создания. Status = 2 — отменённая запись, она время не занимает.</summary>
    public static readonly string[] CreateSql =
    [
        $"ALTER TABLE db_shift ADD CONSTRAINT {ShiftDoctorTime} EXCLUDE USING gist (\"DoctorId\" WITH =, tsrange(\"StartAt\", \"EndAt\") WITH &&);",
        $"ALTER TABLE db_shift ADD CONSTRAINT {ShiftRoomTime} EXCLUDE USING gist (\"RoomId\" WITH =, tsrange(\"StartAt\", \"EndAt\") WITH &&);",
        $"ALTER TABLE db_appointment ADD CONSTRAINT {AppointmentDoctorTime} EXCLUDE USING gist (\"DoctorId\" WITH =, tsrange(\"StartAt\", \"EndAt\") WITH &&) WHERE (\"Status\" <> 2);",
    ];

    public static readonly string[] DropSql =
    [
        $"ALTER TABLE db_appointment DROP CONSTRAINT IF EXISTS {AppointmentDoctorTime};",
        $"ALTER TABLE db_shift DROP CONSTRAINT IF EXISTS {ShiftRoomTime};",
        $"ALTER TABLE db_shift DROP CONSTRAINT IF EXISTS {ShiftDoctorTime};",
    ];

    /// <summary>Понятное сообщение для нарушенного ограничения.</summary>
    public static string MessageFor(string? constraintName) => constraintName switch
    {
        AppointmentDoctorTime => "Это время уже занято — выберите другое.",
        ShiftDoctorTime => "У специалиста уже есть смена в это время.",
        ShiftRoomTime => "Кабинет в это время занят другим специалистом.",
        _ => "Время пересекается с уже существующим.",
    };
}
