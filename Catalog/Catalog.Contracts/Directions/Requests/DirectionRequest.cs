using System.ComponentModel.DataAnnotations;

namespace Catalog.Contracts.Directions.Requests;

/// <summary>Создание и изменение направления.</summary>
public record DirectionRequest
{
    /// <summary>Название, например «Кардиология».</summary>
    [Required(AllowEmptyStrings = false), StringLength(150)]
    public required string Title { get; init; }

    /// <summary>
    /// Адрес страницы на сайте (/services/{slug}): латиница, цифры, дефисы.
    /// Пусто — сформируется из названия транслитерацией.
    /// </summary>
    [StringLength(100)]
    public string? Slug { get; init; }

    /// <summary>Короткое описание для карточки и страницы направления.</summary>
    [StringLength(1000)]
    public string? Description { get; init; }

    /// <summary>Специальность врачей из Doctor API — по ней на странице направления показываются врачи.</summary>
    [Range(1, int.MaxValue)]
    public int? SpecialtyId { get; init; }

    /// <summary>Порядок на сайте (по возрастанию).</summary>
    [Range(0, 10000)]
    public int SortOrder { get; init; }

    /// <summary>false — скрыть с сайта.</summary>
    public bool IsActive { get; init; } = true;
}
