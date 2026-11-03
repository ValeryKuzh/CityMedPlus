using System.Linq.Expressions;

namespace Shared.Persistence;

/// <summary>
/// Описание запроса к хранилищу: фильтры, связанные данные, сортировка, пагинация.
/// Спецификация только описывает запрос и не зависит от EF Core —
/// применяет её к <see cref="IQueryable{T}"/> слой Persistence.
/// </summary>
/// <typeparam name="TEntity">Тип сущности.</typeparam>
public interface ISpecification<TEntity> where TEntity : class
{
    /// <summary>Условия фильтрации (объединяются через AND).</summary>
    IReadOnlyList<Expression<Func<TEntity, bool>>> Criteria { get; }

    /// <summary>Связанные данные для загрузки (Include).</summary>
    IReadOnlyList<Expression<Func<TEntity, object>>> Includes { get; }

    /// <summary>Вложенные связанные данные в виде пути, например <c>"Specialties.Specialty"</c>.</summary>
    IReadOnlyList<string> IncludeStrings { get; }

    /// <summary>Сортировка; <c>null</c> — без сортировки.</summary>
    Func<IQueryable<TEntity>, IOrderedQueryable<TEntity>>? OrderBy { get; }

    /// <summary>Сколько записей пропустить.</summary>
    int? Skip { get; }

    /// <summary>Сколько записей взять.</summary>
    int? Take { get; }

    /// <summary>
    /// Отслеживать ли изменения загруженных сущностей.
    /// По умолчанию <c>false</c> — запросы только на чтение.
    /// </summary>
    bool IsTracking { get; }
}
