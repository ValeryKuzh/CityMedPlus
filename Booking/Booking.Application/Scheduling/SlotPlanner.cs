namespace Booking.Application.Scheduling;

/// <summary>
/// Подбор времени начала приёма внутри смены.
/// <para>
/// Плотный режим (для пациентов): предлагаем только такое время, после которого рядом с приёмом
/// не останется промежутка короче минимального — его потом нечем заполнить. Всегда предлагаем
/// время «встык» к началу смены, к предыдущей записи и к следующей записи / концу смены:
/// такие варианты сжимают расписание лучше всего.
/// </para>
/// <para>Свободный режим (для менеджера): любое свободное время с заданным шагом.</para>
/// </summary>
internal static class SlotPlanner
{
    public static IReadOnlyList<DateTime> PlanStarts(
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
        var starts = new SortedSet<DateTime>();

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

            if (dense)
            {
                if (hardLeft)
                {
                    starts.Add(start);
                }

                starts.Add(freeEnd - duration);
            }

            for (var t = RoundUp(start, stepMinutes); t + duration <= freeEnd; t = t.AddMinutes(stepMinutes))
            {
                if (!dense)
                {
                    starts.Add(t);
                    continue;
                }

                var leftGap = t - start;
                var rightGap = freeEnd - (t + duration);
                var leftOk = !hardLeft || leftGap == TimeSpan.Zero || leftGap >= minGap;
                var rightOk = rightGap == TimeSpan.Zero || rightGap >= minGap;
                if (leftOk && rightOk)
                {
                    starts.Add(t);
                }
            }
        }

        return starts.ToList();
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
