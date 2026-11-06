using Doctor.Domain.Entities;
using Doctor.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Doctor.Persistence.Seed;

/// <summary>
/// Демо-данные для разработки: справочник специальностей и несколько вымышленных врачей.
/// Специальности совпадают с направлениями каталога услуг (Catalog) — по названию и по порядку id.
/// Добавляются только в пустые таблицы, поэтому повторный запуск ничего не дублирует
/// и не трогает данные, созданные вручную.
/// </summary>
internal static class DemoDataSeeder
{
    public static async Task SeedAsync(DoctorDbContext context, ILogger logger, CancellationToken cancellationToken)
    {
        if (!await context.Specialties.AnyAsync(cancellationToken))
        {
            context.Specialties.AddRange(
                new DbSpecialty { Title = "Терапия", Description = "Диагностика и лечение заболеваний внутренних органов." },
                new DbSpecialty { Title = "Кардиология", Description = "Заболевания сердца и сосудов." },
                new DbSpecialty { Title = "Неврология", Description = "Заболевания нервной системы." },
                new DbSpecialty { Title = "Гинекология", Description = "Женское здоровье: профилактика, диагностика и лечение." },
                new DbSpecialty { Title = "Стоматология", Description = "Лечение и профилактика заболеваний зубов и дёсен." },
                new DbSpecialty { Title = "Эндокринология", Description = "Заболевания эндокринной системы." },
                new DbSpecialty { Title = "Функциональная диагностика", Description = "УЗИ и другие исследования работы органов." },
                new DbSpecialty { Title = "Рентген", Description = "Рентгеновские снимки и томография зубов и челюсти." },
                new DbSpecialty { Title = "Анализы", Description = "Лабораторная диагностика." });

            await context.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Добавлены демо-специальности.");
        }

        if (await context.Doctors.AnyAsync(cancellationToken))
        {
            return;
        }

        var specialties = await context.Specialties.ToDictionaryAsync(s => s.Title, cancellationToken);

        DbDoctor Doctor(
            string surname, string name, string? patronymic, DateOnly birth, string position,
            DbQualification qualification, int careerStart, string description, params string[] specialtyTitles)
        {
            var doctor = new DbDoctor
            {
                Surname = surname,
                Name = name,
                Patronymic = patronymic,
                DateOfBirth = birth,
                Position = position,
                Qualification = qualification,
                CareerStartYear = careerStart,
                Description = description,
            };

            foreach (var title in specialtyTitles)
            {
                if (specialties.TryGetValue(title, out var specialty))
                {
                    doctor.Specialties.Add(new DbDoctorSpecialtyM2M { Specialty = specialty });
                }
            }

            return doctor;
        }

        context.Doctors.AddRange(
            Doctor("Демидов", "Олег", "Петрович", new DateOnly(1975, 3, 14), "Врач-терапевт",
                DbQualification.Highest, 2000, "Ведёт приём взрослых пациентов, профилактические осмотры.",
                "Терапия"),
            Doctor("Лаптева", "Ирина", "Андреевна", new DateOnly(1982, 9, 2), "Врач-кардиолог",
                DbQualification.First, 2007, "Диагностика и лечение артериальной гипертензии и нарушений ритма.",
                "Кардиология", "Функциональная диагностика"),
            Doctor("Соколов", "Артём", null, new DateOnly(1990, 1, 27), "Врач-невролог",
                DbQualification.Second, 2015, "Головные боли, боли в спине, нарушения сна.",
                "Неврология"),
            Doctor("Кравец", "Марина", "Олеговна", new DateOnly(1986, 6, 11), "Врач-гинеколог",
                DbQualification.First, 2011, "Профилактические осмотры, планирование и ведение беременности.",
                "Гинекология"),
            Doctor("Жуков", "Денис", "Игоревич", new DateOnly(1979, 12, 5), "Врач-стоматолог",
                DbQualification.Highest, 2003, "Лечение кариеса и пульпита, профессиональная гигиена, чтение рентгеновских снимков.",
                "Стоматология", "Рентген"),
            Doctor("Ковальчук", "Анна", "Сергеевна", new DateOnly(1988, 4, 22), "Медицинская сестра",
                DbQualification.Highest, 2009, "Забор крови из вены и пальца, инъекции и капельницы — аккуратно и почти безболезненно.",
                "Анализы", "Терапия"));

        await context.SaveChangesAsync(cancellationToken);
        logger.LogInformation("Добавлены демо-врачи.");
    }
}
