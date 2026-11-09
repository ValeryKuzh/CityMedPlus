import { pluralize } from '@/shared/lib';
import type { IDoctorReferences } from '@/admin/features/manage-booking';
import type { IRemovalPlan } from '../model/removal-plan';

export function planDoctorRemoval(name: string, refs: IDoctorReferences): IRemovalPlan {
    const confirmLabel = 'Удалить навсегда';
    const appointments = refs.activeFutureAppointments;

    if (appointments > 0) {
        const count = `${appointments} ${pluralize(appointments, ['будущая запись', 'будущие записи', 'будущих записей'])}`;
        return {
            title: `Нельзя удалить «${name}»`,
            blocked: `К этому специалисту есть ${count}. Перенесите их другому специалисту или отмените в разделе «Записи», затем удалите карточку.`,
            intro: '',
            lines: [],
            confirmLabel,
        };
    }

    const lines: string[] = [];
    if (refs.shifts > 0) lines.push(`Смены в расписании будут удалены: ${refs.shifts}.`);
    if (refs.roomTitle) lines.push(`Кабинет «${refs.roomTitle}» будет откреплён.`);
    if (refs.openRequests > 0) {
        const requests = pluralize(refs.openRequests, ['открытая заявка станет', 'открытые заявки станут', 'открытых заявок станут']);
        lines.push(`${refs.openRequests} ${requests} «любой специалист».`);
    }

    return {
        title: `Удалить «${name}» навсегда`,
        blocked: null,
        intro: lines.length > 0 ? 'Карточка и фото удалятся, отменить это нельзя. Вместе с ней:' : 'Карточка и фото удалятся, отменить это нельзя.',
        lines,
        outro: 'Чтобы временно убрать специалиста с сайта, нажмите «Скрыть».',
        confirmLabel,
    };
}
