namespace Doctor.Contracts.Doctors.Responses;

/// <summary>Краткая информация о враче (для каталога).</summary>
/// <remarks>Имена свойств сериализуются в camelCase (настройка ASP.NET Core по умолчанию).</remarks>
public record DoctorSummaryResponse
{
    /// <summary>Идентификатор врача.</summary>
    public required int Id { get; init; }

    /// <summary>Фамилия.</summary>
    public required string Surname { get; init; }

    /// <summary>Имя.</summary>
    public required string Name { get; init; }

    /// <summary>Отчество (может отсутствовать).</summary>
    public string? Patronymic { get; init; }

    /// <summary>Должность.</summary>
    public required string Position { get; init; }

    /// <summary>Ссылка на фотографию.</summary>
    public string? PhotoUrl { get; init; }

    /// <summary>Работает ли врач в клинике (false — скрыт с сайта; такие видны только с includeInactive).</summary>
    public required bool IsActive { get; init; }
}
