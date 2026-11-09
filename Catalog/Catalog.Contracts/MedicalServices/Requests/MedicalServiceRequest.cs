using System.ComponentModel.DataAnnotations;

namespace Catalog.Contracts.MedicalServices.Requests;

/// <summary>Создание и изменение услуги.</summary>
public record MedicalServiceRequest
{
    /// <summary>Направление, к которому относится услуга.</summary>
    [Range(1, int.MaxValue)]
    public required int DirectionId { get; init; }

    /// <summary>Название, например «Консультация кардиолога».</summary>
    [Required(AllowEmptyStrings = false), StringLength(200)]
    public required string Title { get; init; }

    /// <summary>Цена в белорусских рублях.</summary>
    [Range(typeof(decimal), "0", "100000")]
    public required decimal Price { get; init; }

    /// <summary>true — на сайте «от {Price} руб.».</summary>
    public bool IsPriceFrom { get; init; }

    /// <summary>Длительность в минутах (на сайте не показывается).</summary>
    [Range(5, 600)]
    public int? DurationMinutes { get; init; }

    /// <summary>true — услугу можно заказать через заявку на сайте; тогда нужна длительность.</summary>
    public bool IsOnlineBookable { get; init; }

    /// <summary>Памятка пациенту: как подготовиться.</summary>
    [StringLength(1000)]
    public string? Preparation { get; init; }

    /// <summary>Порядок внутри направления (по возрастанию).</summary>
    [Range(0, 10000)]
    public int SortOrder { get; init; }

    /// <summary>false — скрыть с сайта.</summary>
    public bool IsActive { get; init; } = true;
}
