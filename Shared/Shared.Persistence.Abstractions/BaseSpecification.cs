using System.Linq.Expressions;

namespace Shared.Persistence;

/// <summary>
/// Базовый класс спецификации. Наследники настраивают запрос в конструкторе
/// через защищённые методы <see cref="Filter"/>, <see cref="Include(Expression{Func{T, object}})"/> и т.д.
/// </summary>
/// <typeparam name="T">Тип сущности.</typeparam>
public class BaseSpecification<T> : ISpecification<T> where T : class
{
    private readonly List<Expression<Func<T, bool>>> _criteria = new();
    private readonly List<Expression<Func<T, object>>> _includes = new();
    private readonly List<string> _includeStrings = new();

    /// <inheritdoc />
    public IReadOnlyList<Expression<Func<T, bool>>> Criteria => _criteria;

    /// <inheritdoc />
    public IReadOnlyList<Expression<Func<T, object>>> Includes => _includes;

    /// <inheritdoc />
    public IReadOnlyList<string> IncludeStrings => _includeStrings;

    /// <inheritdoc />
    public Func<IQueryable<T>, IOrderedQueryable<T>>? OrderBy { get; private set; }

    /// <inheritdoc />
    public int? Skip { get; private set; }

    /// <inheritdoc />
    public int? Take { get; private set; }

    /// <inheritdoc />
    public bool IsTracking { get; private set; }

    /// <summary>Добавляет условие фильтрации.</summary>
    protected void Filter(Expression<Func<T, bool>> criteria) => _criteria.Add(criteria);

    /// <summary>Добавляет загрузку связанных данных.</summary>
    protected void Include(Expression<Func<T, object>> include) => _includes.Add(include);

    /// <summary>Добавляет загрузку вложенных связанных данных по пути.</summary>
    protected void Include(string includePath) => _includeStrings.Add(includePath);

    /// <summary>Задаёт сортировку.</summary>
    protected void ApplyOrderBy(Func<IQueryable<T>, IOrderedQueryable<T>> orderBy) => OrderBy = orderBy;

    /// <summary>Задаёт пагинацию.</summary>
    protected void ApplyPaging(int skip, int take)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(skip);
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(take);
        Skip = skip;
        Take = take;
    }

    /// <summary>Включает отслеживание изменений (нужно для сценариев изменения данных).</summary>
    protected void AsTracking() => IsTracking = true;
}
