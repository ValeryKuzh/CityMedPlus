namespace Content.Contracts.Contacts;

/// <summary>Ссылка на соцсеть или мессенджер клиники.</summary>
public record SocialLink
{
    /// <summary>Сеть: instagram, telegram, viber или другая.</summary>
    public string Network { get; init; } = "";

    /// <summary>Абсолютная ссылка http(s).</summary>
    public string Url { get; init; } = "";

    /// <summary>Подпись для сайта.</summary>
    public string Label { get; init; } = "";
}
