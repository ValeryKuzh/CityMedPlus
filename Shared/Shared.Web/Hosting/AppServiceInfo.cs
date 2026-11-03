namespace Shared.Web.Hosting;

/// <summary>Название и описание микросервиса для Swagger.</summary>
/// <param name="Title">Название API, например "Doctor API".</param>
/// <param name="Description">Краткое описание назначения API.</param>
public record AppServiceInfo(string Title, string Description);
