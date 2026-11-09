namespace Content.Contracts.Contacts;

/// <summary>Контакты клиники — единый документ, который показывают сайт и админка.</summary>
public record ClinicInfo
{
    public string City { get; init; } = "";

    public string Street { get; init; } = "";

    public Coordinates Coordinates { get; init; } = new();

    /// <summary>Ориентиры рядом с клиникой, не больше 10, каждый до 200 символов.</summary>
    public IReadOnlyList<string> Landmarks { get; init; } = [];

    public string Email { get; init; } = "";

    /// <summary>Общий график работы.</summary>
    public string Hours { get; init; } = "";

    /// <summary>Помещения клиники: от 1 до 10.</summary>
    public IReadOnlyList<ClinicLocation> Locations { get; init; } = [];

    /// <summary>Соцсети, не больше 10.</summary>
    public IReadOnlyList<SocialLink> Socials { get; init; } = [];
}
