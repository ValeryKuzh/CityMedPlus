namespace Catalog.Domain.Entities;

/// <summary>
/// Медицинская услуга с ценой: консультация, исследование, анализ.
/// </summary>
public class DbMedicalService
{
    public int Id { get; set; }

    public int DirectionId { get; set; }

    public DbDirection Direction { get; set; } = null!;

    public string Title { get; set; } = null!;

    /// <summary>Цена в белорусских рублях.</summary>
    public decimal Price { get; set; }

    /// <summary>true — на сайте «от {Price} руб.»: итог зависит от объёма.</summary>
    public bool IsPriceFrom { get; set; }

    /// <summary>Длительность в минутах — для расписания и записи; на сайте не показывается.</summary>
    public int? DurationMinutes { get; set; }

    /// <summary>true — услугу можно заказать через заявку на сайте; длительность тогда обязательна (она задаёт длину слота).</summary>
    public bool IsOnlineBookable { get; set; }

    /// <summary>Памятка пациенту: как подготовиться (натощак, без алкоголя за сутки и т.п.).</summary>
    public string? Preparation { get; set; }

    /// <summary>Порядок внутри направления (по возрастанию).</summary>
    public int SortOrder { get; set; }

    /// <summary>false — услуга скрыта с сайта.</summary>
    public bool IsActive { get; set; }
}
