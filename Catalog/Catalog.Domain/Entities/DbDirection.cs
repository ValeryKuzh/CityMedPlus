namespace Catalog.Domain.Entities;

/// <summary>
/// Направление медицины (Кардиология, УЗИ-диагностика, Анализы…) — группа услуг на сайте.
/// </summary>
public class DbDirection
{
    public int Id { get; set; }

    /// <summary>Название (уникальное).</summary>
    public string Title { get; set; } = null!;

    /// <summary>Адрес страницы на сайте: /services/{slug}. Латиница, цифры и дефисы, уникальный.</summary>
    public string Slug { get; set; } = null!;

    /// <summary>Короткое описание для карточки и страницы направления.</summary>
    public string? Description { get; set; }

    /// <summary>
    /// Специальность врачей из Doctor-сервиса: по ней на странице направления показываются врачи.
    /// Внешнего ключа нет — это другая БД; у направлений без врачей (Анализы) — null.
    /// </summary>
    public int? SpecialtyId { get; set; }

    /// <summary>Порядок на сайте (по возрастанию).</summary>
    public int SortOrder { get; set; }

    /// <summary>false — направление скрыто с сайта.</summary>
    public bool IsActive { get; set; }

    public ICollection<DbMedicalService> Services { get; set; } = new List<DbMedicalService>();
}
