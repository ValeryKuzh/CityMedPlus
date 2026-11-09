using System.Text.Json.Serialization;

namespace Content.Contracts.Contacts;

/// <summary>
/// Помещение клиники (кабинет, этаж). Идентификатор — slug, на него ссылаются кабинеты
/// сервиса записи (LocationId), поэтому сервер его никогда не переписывает.
/// </summary>
public record ClinicLocation
{
    /// <summary>Идентификатор: латиница в нижнем регистре, цифры и дефисы, до 32 символов.</summary>
    public string Id { get; init; } = "";

    /// <summary>Порядковый номер 1..n; сервер перенумеровывает по порядку в списке.</summary>
    public int Index { get; init; }

    public string Title { get; init; } = "";

    public string ShortTitle { get; init; } = "";

    public string Hours { get; init; } = "";

    /// <summary>Главное помещение (ровно одно); false не передаётся.</summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
    public bool IsMain { get; init; }

    /// <summary>Пояснение (как пройти и так далее); не передаётся, если его нет.</summary>
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Note { get; init; }

    public IReadOnlyList<LocationPhone> Phones { get; init; } = [];
}
