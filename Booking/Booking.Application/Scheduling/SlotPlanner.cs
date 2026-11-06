namespace Booking.Application.Scheduling;

/// <summary>
/// Подбор времени начала приёма внутри смены с учётом длительности услуги.
/// <para>
/// Плотный режим (для пациентов) — в каждом свободном окне смены предлагаем:
/// <list type="bullet">
/// <item>«плитку» от левого и от правого края окна с шагом, равным длительности услуги: такие приёмы
/// ложатся встык друг к другу и к соседним записям, окно заполняется без остатка;</item>
/// <item>круглое время (шаг RoundStepMinutes) — для тех, кому так удобнее.</item>
/// </list>
/// Любой вариант отбрасывается, если рядом с ним остаётся промежуток короче минимального — его потом нечем заполнить.
/// Варианты встык к записи или краю смены помечаются рекомендованными.
/// </para>
/// <para>Свободный режим (для менеджера): любое свободное время с заданным шагом.</para>
/// </summary>
internal static class SlotPlanner
{
    public static IReadOnlyList<PlannedStart> PlanStarts(
        DateTime shiftStart,
        DateTime shiftEnd,
        IReadOnlyList<(DateTime Start, DateTime End)> busy,
        DateTime earliest,
        int durationMinutes,
        int stepMinutes,
        int minGapMinutes,
        bool dense)
    {
        var duration = TimeSpan.FromMinutes(durationMinutes);
        var minGap = TimeSpan.FromMinutes(minGapMinutes);
        // Начало → рекомендовано ли; «рекомендовано» побеждает при совпадении
        var starts = new SortedDictionary<DateTime, bool>();
        void Add(DateTime start, bool recommended) =>
            starts[start] = recommended || (starts.TryGetValue(start, out var existing) && existing);

        foreach (var (freeStart, freeEnd) in FreeIntervals(shiftStart, shiftEnd, busy))
        {
            if (freeEnd <= earliest)
            {
                continue;
            }

            var start = freeStart;
            // Слева начало смены или чужая запись — зазор там потом не заполнить.
            // Если же окно обрезано текущим временем, прошлое всё равно потеряно, зазор не важен.
            var hardLeft = true;
            if (start < earliest)
            {
                start = RoundUp(earliest, stepMinutes);
                hardLeft = false;
            }

            if (freeEnd - start < duration)
            {
                continue;
            }

            if (!dense)
            {
                for (var t = RoundUp(start, stepMinutes); t + duration <= freeEnd; t = t.AddMinutes(stepMinutes))
                {
                    Add(t, false);
                }

                continue;
            }

            bool GapsOk(DateTime t)
            {
                var leftGap = t - start;
                var rightGap = freeEnd - (t + duration);
                return (!hardLeft || leftGap == TimeSpan.Zero || leftGap >= minGap)
                       && (rightGap == TimeSpan.Zero || rightGap >= minGap);
            }

            // Плитка от левого края: первый приём — встык к предыдущей записи или началу смены
            for (var t = start; t + duration <= freeEnd; t += duration)
            {
                if (GapsOk(t))
                {
                    Add(t, hardLeft && t == start);
                }
            }

            // Плитка от правого края: последний приём — встык к следующей записи или концу смены
            for (var t = freeEnd - duration; t >= start; t -= duration)
            {
                if (GapsOk(t))
                {
                    Add(t, t + duration == freeEnd);
                }
            }

            // Круглое время
            for (var t = RoundUp(start, stepMinutes); t + duration <= freeEnd; t = t.AddMinutes(stepMinutes))
            {
                if (GapsOk(t))
                {
                    Add(t, false);
                }
            }
        }

        return starts.Select(s => new PlannedStart(s.Key, s.Value)).ToList();
    }

    /// <summary>Свободные промежутки смены между занятыми интервалами.</summary>
    internal static IEnumerable<(DateTime Start, DateTime End)> FreeIntervals(
        DateTime shiftStart,
        DateTime shiftEnd,
        IReadOnlyList<(DateTime Start, DateTime End)> busy)
    {
        var cursor = shiftStart;
        foreach (var (start, end) in busy.OrderBy(b => b.Start))
        {
            if (end <= cursor)
            {
                continue;
            }

            if (start >= shiftEnd)
            {
                break;
            }

            if (start > cursor)
            {
                yield return (cursor, start);
            }

            cursor = end;
        }

        if (cursor < shiftEnd)
        {
            yield return (cursor, shiftEnd);
        }
    }

    /// <summary>Округляет время вверх до сетки с шагом stepMinutes от полуночи.</summary>
    internal static DateTime RoundUp(DateTime value, int stepMinutes)
    {
        var step = TimeSpan.FromMinutes(stepMinutes).Ticks;
        var sinceMidnight = value.Ticks - value.Date.Ticks;
        var rounded = (sinceMidnight + step - 1) / step * step;
        return value.Date.AddTicks(rounded);
    }
}
