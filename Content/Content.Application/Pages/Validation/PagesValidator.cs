using Content.Contracts.Pages;
using Shared.Application.Exceptions;

namespace Content.Application.Pages.Validation;

/// <summary>
/// Проверка и нормализация информационных страниц. Собирает все ошибки сразу (поле → сообщения).
/// </summary>
internal static class PagesValidator
{
    private const int MaxTitle = 120;
    private const int MaxIntro = 600;
    private const int MaxBody = 20_000;
    private const int MaxInsurers = 50;
    private const int MaxInsurerName = 150;
    private const int MaxInsurerNote = 300;
    private const int MaxContactNote = 500;

    /// <exception cref="ValidationException">Есть хотя бы одна ошибка.</exception>
    public static AboutPage Normalize(AboutPage request)
    {
        ArgumentNullException.ThrowIfNull(request);

        var errors = new Dictionary<string, List<string>>();
        var page = new AboutPage
        {
            Title = Required(request.Title, "title", MaxTitle, errors),
            Intro = Required(request.Intro, "intro", MaxIntro, errors),
            Body = Body(request.Body, errors),
        };

        Throw(errors);
        return page;
    }

    /// <exception cref="ValidationException">Есть хотя бы одна ошибка.</exception>
    public static InsurancePage Normalize(InsurancePage request)
    {
        ArgumentNullException.ThrowIfNull(request);

        var errors = new Dictionary<string, List<string>>();
        var page = new InsurancePage
        {
            Title = Required(request.Title, "title", MaxTitle, errors),
            Intro = Required(request.Intro, "intro", MaxIntro, errors),
            Body = Body(request.Body, errors),
            Insurers = Insurers(request.Insurers, errors),
            ContactNote = Optional(request.ContactNote, "contactNote", MaxContactNote, errors) ?? "",
        };

        Throw(errors);
        return page;
    }

    private static List<Insurer> Insurers(IReadOnlyList<Insurer>? insurers, Dictionary<string, List<string>> errors)
    {
        var result = new List<Insurer>();
        if (insurers is null)
        {
            return result;
        }

        if (insurers.Count > MaxInsurers)
        {
            Add(errors, "insurers", $"Страховых компаний не больше {MaxInsurers}.");
        }

        for (var i = 0; i < insurers.Count; i++)
        {
            var insurer = insurers[i];
            if (insurer is null)
            {
                Add(errors, $"insurers[{i}]", "Страховая компания не заполнена.");
                continue;
            }

            result.Add(new Insurer
            {
                Name = Required(insurer.Name, $"insurers[{i}].name", MaxInsurerName, errors),
                Note = Optional(insurer.Note, $"insurers[{i}].note", MaxInsurerNote, errors),
            });
        }

        return result;
    }

    private static string Body(string? value, Dictionary<string, List<string>> errors)
    {
        var text = (value ?? "").Replace("\r\n", "\n").Trim();
        if (text.Length == 0)
        {
            Add(errors, "body", "Поле не может быть пустым.");
        }
        else if (text.Length > MaxBody)
        {
            Add(errors, "body", $"Не длиннее {MaxBody} символов.");
        }

        return text;
    }

    private static string Required(string? value, string field, int maxLength, Dictionary<string, List<string>> errors)
    {
        var text = value?.Trim() ?? "";
        if (text.Length == 0)
        {
            Add(errors, field, "Поле не может быть пустым.");
        }
        else if (text.Length > maxLength)
        {
            Add(errors, field, $"Не длиннее {maxLength} символов.");
        }

        return text;
    }

    private static string? Optional(string? value, string field, int maxLength, Dictionary<string, List<string>> errors)
    {
        var text = value?.Trim() ?? "";
        if (text.Length > maxLength)
        {
            Add(errors, field, $"Не длиннее {maxLength} символов.");
        }

        return text.Length == 0 ? null : text;
    }

    private static void Throw(Dictionary<string, List<string>> errors)
    {
        if (errors.Count > 0)
        {
            throw new ValidationException(errors.ToDictionary(e => e.Key, e => e.Value.ToArray()));
        }
    }

    private static void Add(Dictionary<string, List<string>> errors, string field, string message)
    {
        if (!errors.TryGetValue(field, out var list))
        {
            errors[field] = list = [];
        }

        list.Add(message);
    }
}
