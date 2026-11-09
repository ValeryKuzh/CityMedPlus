using Content.Contracts.News.Requests;
using Content.Contracts.News.Responses;
using Shared.Application.Exceptions;

namespace Content.Application.News.Interfaces;

/// <summary>
/// Новости клиники: публичный список и страницы, администрирование.
/// </summary>
public interface INewsService
{
    /// <summary>
    /// Страница списка опубликованных новостей: новые сверху.
    /// </summary>
    /// <param name="request">Номер и размер страницы.</param>
    /// <param name="cancellationToken">Токен отмены операции.</param>
    Task<NewsPageResponse> GetPageAsync(GetNewsRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Опубликованная новость по идентификатору.
    /// </summary>
    /// <exception cref="NotFoundException">Новости нет или она не опубликована.</exception>
    Task<NewsDetailsResponse> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Все новости, включая черновики, для админки: недавно изменённые сверху.
    /// </summary>
    Task<IReadOnlyList<NewsManageItemResponse>> GetManagedAsync(GetManagedNewsRequest filter, CancellationToken cancellationToken = default);

    /// <summary>
    /// Новость для редактирования.
    /// </summary>
    /// <exception cref="NotFoundException">Новость не найдена.</exception>
    Task<NewsManageDetailsResponse> GetManagedByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>
    /// Создаёт новость.
    /// </summary>
    /// <returns>Идентификатор новости.</returns>
    /// <exception cref="ValidationException">Некорректные данные.</exception>
    Task<int> CreateAsync(NewsRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Изменяет новость.
    /// </summary>
    /// <exception cref="NotFoundException">Новость не найдена.</exception>
    /// <exception cref="ValidationException">Некорректные данные.</exception>
    Task UpdateAsync(int id, NewsRequest request, CancellationToken cancellationToken = default);

    /// <summary>
    /// Удаляет новость вместе с файлом обложки.
    /// </summary>
    /// <exception cref="NotFoundException">Новость не найдена.</exception>
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
