import { pluralize } from '@/shared/lib';
import type { IServiceReferences } from '@/admin/features/manage-booking';
import type { IRemovalPlan } from '../model/removal-plan';

export function planServiceRemoval(title: string, refs: IServiceReferences, hideHint: string): IRemovalPlan {
    const confirmLabel = 'Удалить услугу';
    const appointments = refs.futureAppointments;

    if (appointments > 0) {
        const count = `${appointments} ${pluralize(appointments, ['будущая запись', 'будущие записи', 'будущих записей'])}`;
        return {
            title: `Нельзя удалить «${title}»`,
            blocked: `На эту услугу есть ${count}. Перенесите их или отмените в разделе «Записи», затем удалите услугу.`,
            intro: '',
            lines: [],
            confirmLabel,
        };
    }

    const lines: string[] = [];
    if (refs.openRequests > 0) lines.push(`Открытые заявки на услугу будут удалены: ${refs.openRequests}.`);
    if (refs.historyAppointments > 0) lines.push(`Прошедшие и отменённые записи (${refs.historyAppointments}) останутся в истории.`);

    return {
        title: `Удалить услугу «${title}»`,
        blocked: null,
        intro: lines.length > 0 ? 'Услуга пропадёт из прайс-листа, отменить это нельзя. Что ещё произойдёт:' : 'Услуга пропадёт из прайс-листа, отменить это нельзя.',
        lines,
        outro: hideHint,
        confirmLabel,
    };
}
