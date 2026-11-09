namespace Catalog.Contracts.MedicalServices.Responses;

/// <summary>Услуга с ценой.</summary>
public record MedicalServiceResponse
{
    public required int Id { get; init; }

    public required int DirectionId { get; init; }

    public required string DirectionTitle { get; init; }

    /// <summary>Адрес страницы направления: /directions/{slug}.</summary>
    public required string DirectionSlug { get; init; }

    public required string Title { get; init; }

    /// <summary>Цена в белорусских рублях.</summary>
    public required decimal Price { get; init; }

    /// <summary>true — «от {Price} руб.».</summary>
    public required bool IsPriceFrom { get; init; }

    /// <summary>Длительность в минутах (для администрирования и записи).</summary>
    public int? DurationMinutes { get; init; }

    /// <summary>true — услугу можно заказать через заявку на сайте (длительность задана).</summary>
    public bool IsOnlineBookable { get; init; }

    /// <summary>Памятка пациенту: как подготовиться.</summary>
    public string? Preparation { get; init; }

    public required int SortOrder { get; init; }

    public required bool IsActive { get; init; }
}
