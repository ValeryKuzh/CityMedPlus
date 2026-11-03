namespace Doctor.Contracts.Specialties.Responses;

/// <summary>Специальность врача.</summary>
public record SpecialtyResponse
{
    /// <summary>Идентификатор специальности.</summary>
    public required int Id { get; init; }

    /// <summary>Название специальности.</summary>
    public required string Name { get; init; }

    /// <summary>Описание специальности.</summary>
    public string? Description { get; init; }
}
