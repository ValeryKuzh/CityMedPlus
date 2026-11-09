using Content.Application.Contacts.Interfaces;
using Content.Application.Contacts.Services;
using Content.Application.News.Interfaces;
using Content.Application.News.Services;
using Content.Application.Pages.Interfaces;
using Content.Application.Pages.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Content.Application;

/// <summary>
/// Регистрация слоя Application.
/// </summary>
public static class DependencyInjection
{
    /// <summary>
    /// Регистрирует сервисы бизнес-логики контента сайта.
    /// </summary>
    public static IServiceCollection AddContentApplication(this IServiceCollection services)
    {
        // Scoped — в рамках HTTP-запроса, вместе с DbContext, через который работают репозитории
        services.AddScoped<IContactsService, ContactsService>();
        services.AddScoped<IPagesService, PagesService>();
        services.AddScoped<INewsService, NewsService>();
        services.AddScoped<INewsCoverService, NewsCoverService>();

        return services;
    }
}
