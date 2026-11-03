namespace Doctor.Contracts.Doctors.Requests;

/// <summary>
/// Полная замена данных врача (PUT): незаданные необязательные поля очищаются,
/// список специальностей заменяется целиком.
/// </summary>
public record UpdateDoctorRequest : DoctorRequestBase
{
    /// <summary>Работает ли врач в клинике (показывается ли в каталоге).</summary>
    public bool IsActive { get; init; } = true;
}
