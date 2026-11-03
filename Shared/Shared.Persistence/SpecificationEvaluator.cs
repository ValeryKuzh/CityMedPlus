using Microsoft.EntityFrameworkCore;

namespace Shared.Persistence;

/// <summary>
/// Применяет <see cref="ISpecification{TEntity}"/> к запросу EF Core.
/// Единственное место, где описание запроса превращается в вызовы EF (Include, AsNoTracking и т.д.).
/// </summary>
internal static class SpecificationEvaluator
{
    public static IQueryable<TEntity> Apply<TEntity>(IQueryable<TEntity> query, ISpecification<TEntity> spec)
        where TEntity : class
    {
        if (!spec.IsTracking)
        {
            query = query.AsNoTracking();
        }

        foreach (var criteria in spec.Criteria)
        {
            query = query.Where(criteria);
        }

        foreach (var include in spec.Includes)
        {
            query = query.Include(include);
        }

        foreach (var includePath in spec.IncludeStrings)
        {
            query = query.Include(includePath);
        }

        if (spec.OrderBy is not null)
        {
            query = spec.OrderBy(query);
        }

        if (spec.Skip.HasValue)
        {
            query = query.Skip(spec.Skip.Value);
        }

        if (spec.Take.HasValue)
        {
            query = query.Take(spec.Take.Value);
        }

        return query;
    }
}
