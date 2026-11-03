namespace Doctor.Contracts.Doctors;

/// <summary>
/// Квалификационная категория врача. В JSON передаётся строкой: "None", "Highest", "First", "Second".
/// </summary>
/// <remarks>
/// Отдельный тип контракта (не доменный enum), чтобы Contracts не зависел от Domain.
/// Значения должны совпадать с Doctor.Domain.Enums.DbQualification.
/// </remarks>
public enum Qualification
{
    /// <summary>Без категории.</summary>
    None = 0,

    /// <summary>Высшая категория.</summary>
    Highest = 1,

    /// <summary>Первая категория.</summary>
    First = 2,

    /// <summary>Вторая категория.</summary>
    Second = 3,
}
