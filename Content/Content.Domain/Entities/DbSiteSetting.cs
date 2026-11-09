namespace Content.Domain.Entities;

/// <summary>
/// Настройка сайта, хранимая одним JSON-документом (например, контакты клиники под ключом <c>contacts</c>).
/// </summary>
public class DbSiteSetting
{
    /// <summary>Ключ настройки (первичный ключ).</summary>
    public string Key { get; set; } = null!;

    /// <summary>JSON-документ настройки (jsonb); форму задаёт типизированный контракт в Content.Contracts.</summary>
    public string Json { get; set; } = null!;

    /// <summary>Когда настройка последний раз сохранялась (UTC).</summary>
    public DateTime UpdatedAtUtc { get; set; }
}
