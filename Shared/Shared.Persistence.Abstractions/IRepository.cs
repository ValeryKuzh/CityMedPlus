using System.Linq.Expressions;

namespace Shared.Persistence;

/// <summary>
/// Универсальный репозиторий для работы с сущностями и спецификациями.
/// </summary>
/// <typeparam name="TEntity">Тип сущности, с которой работает репозиторий.</typeparam>
public interface IRepository<TEntity> where TEntity : class
{
    /// <summary>
    /// Асинхронно получает одну сущность, удовлетворяющую заданной спецификации.
    /// Отслеживание изменений задаётся спецификацией (<see cref="ISpecification{TEntity}.IsTracking"/>).
    /// </summary>
    /// <param name="spec">Спецификация, содержащая правила фильтрации, сортировки и включения связей (Include).</param>
    /// <param name="ct">Токен отмены операции.</param>
    /// <returns>Найденная сущность или <c>null</c>, если ничего не найдено.</returns>
    Task<TEntity?> GetAsync(ISpecification<TEntity> spec, CancellationToken ct = default);

    /// <summary>
    /// Асинхронно получает список сущностей, удовлетворяющих заданной спецификации.
    /// </summary>
    /// <param name="spec">Спецификация с условиями выборки.</param>
    /// <param name="ct">Токен отмены операции.</param>
    /// <returns>Список доменных сущностей.</returns>
    Task<IReadOnlyList<TEntity>> GetCollectionAsync(ISpecification<TEntity> spec, CancellationToken ct = default);

    /// <summary>
    /// Асинхронно выполняет выборку с проекцией в заданный тип (DTO или анонимный тип) 
    /// непосредственно на уровне базы данных (SQL SELECT).
    /// </summary>
    /// <typeparam name="TResult">Тип получаемого результата (например, DTO).</typeparam>
    /// <param name="spec">Спецификация с условиями фильтрации.</param>
    /// <param name="selector">Выражение проекции (например, <c>e => new MyDto(e.Id, e.Name)</c>).</param>
    /// <param name="ct">Токен отмены операции.</param>
    /// <returns>Спроецированный объект.</returns>
    Task<TResult?> FindAsync<TResult>(
        ISpecification<TEntity> spec, 
        Expression<Func<TEntity, TResult>> selector, 
        CancellationToken ct = default);
    
    /// <summary>
    /// Асинхронно выполняет выборку с проекцией в заданный тип (DTO или анонимный тип) 
    /// непосредственно на уровне базы данных (SQL SELECT).
    /// </summary>
    /// <typeparam name="TResult">Тип получаемого результата (например, DTO).</typeparam>
    /// <param name="spec">Спецификация с условиями фильтрации.</param>
    /// <param name="selector">Выражение проекции (например, <c>e => new MyDto(e.Id, e.Name)</c>).</param>
    /// <param name="ct">Токен отмены операции.</param>
    /// <returns>Список спроецированных объектов.</returns>
    Task<IReadOnlyList<TResult>> FindCollectionAsync<TResult>(
        ISpecification<TEntity> spec, 
        Expression<Func<TEntity, TResult>> selector, 
        CancellationToken ct = default);

    /// <summary>
    /// Проверяет, существуют ли в базе данных сущности, удовлетворяющие спецификации.
    /// Транслируется в оптимизированный SQL-запрос с оператором EXISTS.
    /// </summary>
    /// <param name="spec">Спецификация для проверки условий.</param>
    /// <param name="ct">Токен отмены операции.</param>
    /// <returns><c>true</c>, если найдена хотя бы одна запись; иначе <c>false</c>.</returns>
    Task<bool> AnyAsync(ISpecification<TEntity> spec, CancellationToken ct = default);

    /// <summary>
    /// Асинхронно считает сущности, удовлетворяющие спецификации (для общего числа записей спецификация не должна задавать пагинацию).
    /// </summary>
    /// <param name="spec">Спецификация с условиями фильтрации.</param>
    /// <param name="ct">Токен отмены операции.</param>
    /// <returns>Количество найденных записей.</returns>
    Task<int> CountAsync(ISpecification<TEntity> spec, CancellationToken ct = default);

    /// <summary>
    /// Асинхронно добавляет новую сущность в контекст (помечает как Added).
    /// Изменения не попадут в базу данных до вызова метода <see cref="SaveChangesAsync"/>.
    /// </summary>
    /// <param name="entity">Добавляемая сущность.</param>
    /// <param name="ct">Токен отмены операции.</param>
    Task AddAsync(TEntity entity, CancellationToken ct = default);

    /// <summary>
    /// Асинхронно добавляет коллекцию новых сущностей в контекст.
    /// </summary>
    /// <param name="entities">Коллекция добавляемых сущностей.</param>
    /// <param name="ct">Токен отмены операции.</param>
    Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken ct = default);

    /// <summary>
    /// Помечает существующую сущность как измененную (Modified) в контексте.
    /// </summary>
    /// <param name="entity">Изменяемая сущность.</param>
    void Update(TEntity entity);

    /// <summary>
    /// Помечает сущность на удаление (Deleted) в контексте.
    /// </summary>
    /// <param name="entity">Удаляемая сущность.</param>
    void Remove(TEntity entity);

    /// <summary>
    /// Помечает коллекцию сущностей на удаление в контексте.
    /// </summary>
    /// <param name="entities">Коллекция удаляемых сущностей.</param>
    void RemoveRange(IEnumerable<TEntity> entities);

    /// <summary>
    /// Асинхронно сохраняет все накопленные изменения в контексте базы данных в рамках одной транзакции.
    /// </summary>
    /// <param name="ct">Токен отмены операции.</param>
    /// <returns>Количество затронутых строк в базе данных.</returns>
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}