using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;

namespace Shared.Persistence;

/// <inheritdoc />
public class BaseRepository<TEntity> : IRepository<TEntity> where TEntity : class
{
    private readonly DbContext _context;

    public BaseRepository(DbContext context) => _context = context;

    /// <inheritdoc />
    public async Task<TEntity?> GetAsync(ISpecification<TEntity> spec, CancellationToken ct) =>
        await spec.Apply(_context.Set<TEntity>().AsQueryable().AsNoTracking()).FirstOrDefaultAsync(ct);

    /// <inheritdoc />
    public async Task<IReadOnlyList<TEntity>> GetCollectionAsync(ISpecification<TEntity> spec, CancellationToken ct = default) =>
        await spec.Apply(_context.Set<TEntity>().AsQueryable().AsNoTracking()).ToListAsync(ct);

    /// <inheritdoc />
    public async Task<TResult?> FindAsync<TResult>(
        ISpecification<TEntity> spec, 
        Expression<Func<TEntity, TResult>> selector, 
        CancellationToken ct) => 
        await spec.Apply(_context.Set<TEntity>().AsNoTracking())
            .Select(selector)
            .FirstOrDefaultAsync(ct);

    /// <inheritdoc />
    public async Task<IReadOnlyList<TResult>> FindCollectionAsync<TResult>(
        ISpecification<TEntity> spec, 
        Expression<Func<TEntity, TResult>> selector, 
        CancellationToken ct = default) => 
        await spec.Apply(_context.Set<TEntity>().AsNoTracking())
            .Select(selector)
            .ToListAsync(ct);
    
    /// <inheritdoc />
    public async Task<bool> AnyAsync(ISpecification<TEntity> spec, CancellationToken ct = default) => 
        await spec.Apply(_context.Set<TEntity>().AsQueryable().AsNoTracking()).AnyAsync(ct);

    /// <inheritdoc />
    public async Task AddAsync(TEntity entity, CancellationToken ct) => 
        await _context.Set<TEntity>().AddAsync(entity, ct);

    /// <inheritdoc />
    public async Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken ct = default) => 
        await _context.Set<TEntity>().AddRangeAsync(entities, ct);

    /// <inheritdoc />
    public void Update(TEntity entity) => 
        _context.Set<TEntity>().Update(entity);

    /// <inheritdoc />
    public void Remove(TEntity entity) => 
        _context.Set<TEntity>().Remove(entity);

    /// <inheritdoc />
    public void RemoveRange(IEnumerable<TEntity> entities) => 
        _context.Set<TEntity>().RemoveRange(entities);

    /// <inheritdoc />
    public async Task SaveChangesAsync(CancellationToken ct) => 
        await _context.SaveChangesAsync(ct);
}