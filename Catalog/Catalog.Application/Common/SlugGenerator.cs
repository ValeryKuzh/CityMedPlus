using System.Text;
using System.Text.RegularExpressions;

namespace Catalog.Application.Common;

/// <summary>
/// Адреса страниц (slug): «УЗИ-диагностика» → <c>uzi-diagnostika</c>.
/// </summary>
internal static partial class SlugGenerator
{
    public const int MaxLength = 100;

    private static readonly Dictionary<char, string> Cyrillic = new()
    {
        ['а'] = "a", ['б'] = "b", ['в'] = "v", ['г'] = "g", ['д'] = "d", ['е'] = "e", ['ё'] = "e",
        ['ж'] = "zh", ['з'] = "z", ['и'] = "i", ['й'] = "y", ['к'] = "k", ['л'] = "l", ['м'] = "m",
        ['н'] = "n", ['о'] = "o", ['п'] = "p", ['р'] = "r", ['с'] = "s", ['т'] = "t", ['у'] = "u",
        ['ф'] = "f", ['х'] = "kh", ['ц'] = "ts", ['ч'] = "ch", ['ш'] = "sh", ['щ'] = "shch",
        ['ъ'] = "", ['ы'] = "y", ['ь'] = "", ['э'] = "e", ['ю'] = "yu", ['я'] = "ya",
        // Белорусские буквы
        ['і'] = "i", ['ў'] = "u",
    };

    [GeneratedRegex("^[a-z0-9]+(-[a-z0-9]+)*$")]
    private static partial Regex ValidSlug();

    [GeneratedRegex("-{2,}")]
    private static partial Regex RepeatedDashes();

    /// <summary>Slug из произвольного текста: транслитерация, нижний регистр, дефисы вместо пробелов и знаков.</summary>
    public static string FromText(string text)
    {
        var builder = new StringBuilder(text.Length);
        foreach (var ch in text.Trim().ToLowerInvariant())
        {
            if (Cyrillic.TryGetValue(ch, out var latin))
            {
                builder.Append(latin);
            }
            else if (ch is >= 'a' and <= 'z' or >= '0' and <= '9')
            {
                builder.Append(ch);
            }
            else
            {
                builder.Append('-');
            }
        }

        var slug = RepeatedDashes().Replace(builder.ToString(), "-").Trim('-');
        if (slug.Length > MaxLength)
        {
            slug = slug[..MaxLength].TrimEnd('-');
        }

        return slug;
    }

    /// <summary>Подходит ли строка как slug: латиница, цифры, одиночные дефисы между ними.</summary>
    public static bool IsValid(string slug) => slug.Length <= MaxLength && ValidSlug().IsMatch(slug);
}
