using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;

namespace Shared.Persistence;

public class BaseSpecification<T> : ISpecification<T> where T : class
{
    #region private

    private readonly List<Expression<Func<T, bool>>> _criteria = new();
    private readonly List<Expression<Func<T, object>>> _includes = new();
    private Func<IQueryable<T>, IQueryable<T>>? _orderBy;
    private int? _skip;
    private int? _take;

    #endregion
    
    protected void Filter(Expression<Func<T, bool>> filter) => _criteria.Add(filter);
    protected void Includes(Expression<Func<T, object>> include) => _includes.Add(include);
    protected void ApplyOrderBy(Func<IQueryable<T>, IQueryable<T>> orderBy) => _orderBy = orderBy;
    protected void ApplyPaging(int skip, int take) { _skip = skip; _take = take; }
    
    public virtual IQueryable<T> Apply(IQueryable<T> query)
    {
        // Фильтры
        foreach (var criteria in _criteria)
        {
            query = query.Where(criteria);
        }

        // Связанные данные
        foreach (var include in _includes)
        {
            query = query.Include(include);
        }

        // Сортировка
        if (_orderBy != null)
        {
            query = _orderBy(query);
        }

        // Пагинация
        if (_skip.HasValue) query = query.Skip(_skip.Value);
        if (_take.HasValue) query = query.Take(_take.Value);

        return query;
    }
}