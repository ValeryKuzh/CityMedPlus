namespace Shared.Persistence;

public interface ISpecification<TEntity> where TEntity : class 
{
    IQueryable<TEntity> Apply(IQueryable<TEntity> query);
}