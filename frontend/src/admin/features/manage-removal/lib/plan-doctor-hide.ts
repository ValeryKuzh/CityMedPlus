import type { IDoctorReferences } from '@/admin/features/manage-booking';
import type { IRemovalPlan } from '../model/removal-plan';

/** refs = null, когда сервис записи недоступен: скрыть можно и без примечания про расписание. */
export function planDoctorHide(name: string, refs: IDoctorReferences | null): IRemovalPlan {
    const hasSchedule = refs !== null && (refs.futureShifts > 0 || refs.activeFutureAppointments > 0);
    return {
        title: `Скрыть «${name}»`,
        blocked: null,
        intro: 'Специалист пропадёт с сайта. Вернуть его можно в любой момент.',
        lines: hasSchedule
            ? [`Расписание сохранится: будущих смен ${refs.futureShifts}, записей ${refs.activeFutureAppointments}. Скрытые специалисты не видны на сайте, но принимают по расписанию.`]
            : [],
        confirmLabel: 'Скрыть',
    };
}
