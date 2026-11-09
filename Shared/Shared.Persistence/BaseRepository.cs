using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;

namespace Shared.Persistence;

/// <inheritdoc />
internal class BaseRepository<TEntity> : IRepository<TEntity> where TEntity : class
{
    private readonly DbContext _context;

    public BaseRepository(DbContext context) => _context = context;

    private IQueryable<TEntity> Query(ISpecification<TEntity> spec) =>
        SpecificationEvaluator.Apply(_context.Set<TEntity>(), spec);

    /// <inheritdoc />
    public Task<TEntity?> GetAsync(ISpecification<TEntity> spec, CancellationToken ct = default) =>
        Query(spec).FirstOrDefaultAsync(ct);

    /// <inheritdoc />
    public async Task<IReadOnlyList<TEntity>> GetCollectionAsync(ISpecification<TEntity> spec, CancellationToken ct = default) =>
        await Query(spec).ToListAsync(ct);

    /// <inheritdoc />
    public Task<TResult?> FindAsync<TResult>(
        ISpecification<TEntity> spec,
        Expression<Func<TEntity, TResult>> selector,
        CancellationToken ct = default) =>
        Query(spec).Select(selector).FirstOrDefaultAsync(ct);

    /// <inheritdoc />
    public async Task<IReadOnlyList<TResult>> FindCollectionAsync<TResult>(
        ISpecification<TEntity> spec,
        Expression<Func<TEntity, TResult>> selector,
        CancellationToken ct = default) =>
        await Query(spec).Select(selector).ToListAsync(ct);

    /// <inheritdoc />
    public Task<bool> AnyAsync(ISpecification<TEntity> spec, CancellationToken ct = default) =>
        Query(spec).AnyAsync(ct);

    /// <inheritdoc />
    public Task<int> CountAsync(ISpecification<TEntity> spec, CancellationToken ct = default) =>
        Query(spec).CountAsync(ct);

    /// <inheritdoc />
    public async Task AddAsync(TEntity entity, CancellationToken ct = default) =>
        await _context.Set<TEntity>().AddAsync(entity, ct);

    /// <inheritdoc />
    public Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken ct = default) =>
        _context.Set<TEntity>().AddRangeAsync(entities, ct);

    /// <inheritdoc />
    public void Update(TEntity entity) => _context.Set<TEntity>().Update(entity);

    /// <inheritdoc />
    public void Remove(TEntity entity) => _context.Set<TEntity>().Remove(entity);

    /// <inheritdoc />
    public void RemoveRange(IEnumerable<TEntity> entities) => _context.Set<TEntity>().RemoveRange(entities);

    /// <inheritdoc />
    public Task<int> SaveChangesAsync(CancellationToken ct = default) => _context.SaveChangesAsync(ct);
}
