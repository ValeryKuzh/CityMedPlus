using System.ComponentModel.DataAnnotations;

namespace Content.Contracts.News.Requests;

/// <summary>Страница публичного списка новостей.</summary>
public record GetNewsRequest
{
    /// <summary>Номер страницы, с 1.</summary>
    [Range(1, 100000)]
    public int Page { get; init; } = 1;

    /// <summary>Размер страницы, до 50.</summary>
    [Range(1, 50)]
    public int PageSize { get; init; } = 12;
}
