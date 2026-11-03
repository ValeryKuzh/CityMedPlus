using System.ComponentModel;
using System.Reflection;

namespace Shared.Extensions.Enums;

public static class EnumExtensions
{
    /// <summary>
    /// Возвращает текстовое описание enum из атрибута <c>[Description]</c>.
    /// Если атрибут не задан, возвращает стандартное имя enum в виде строки.
    /// </summary>
    public static string GetDescription(this Enum value)
    {
        var field = value.GetType().GetField(value.ToString());

        if (field?.GetCustomAttribute(typeof(DescriptionAttribute)) is DescriptionAttribute attribute)
        {
            return attribute.Description;
        }

        return value.ToString();
    }
}