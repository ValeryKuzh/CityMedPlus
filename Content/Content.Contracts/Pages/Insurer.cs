namespace Content.Contracts.Pages;

/// <summary>Страховая компания, с которой работает центр.</summary>
public record Insurer
{
    /// <summary>Название, до 150 символов.</summary>
    public string Name { get; init; } = "";

    /// <summary>Пояснение (например, какие программы принимаются), до 300 символов.</summary>
    public string? Note { get; init; }
}
