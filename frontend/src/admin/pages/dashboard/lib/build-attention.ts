import { pluralize } from '@/shared/lib';
import type { IAnalyticsOverview } from '@/admin/features/manage-booking';
import type { IAttentionItem } from '../model/attention-item';

export const OLD_REQUEST_HOURS = 24;

/** Что требует действия менеджера, по тем же данным, что и плитки. */
export function buildAttention({ requests, appointments }: IAnalyticsOverview): IAttentionItem[] {
    const items: IAttentionItem[] = [];

    if (requests.waitingCallback > 0) {
        const count = requests.waitingCallback;
        const old = requests.oldestWaitingHours !== null && requests.oldestWaitingHours >= OLD_REQUEST_HOURS;
        const waiting = `${count} ${pluralize(count, ['заявка ждёт', 'заявки ждут', 'заявок ждут'])} звонка`;
        items.push({
            key: 'waiting',
            text: old ? `${waiting}, самая старая уже ${requests.oldestWaitingHours} ч` : waiting,
            to: '/waitlist',
            urgent: old,
        });
    }

    if (appointments.pending > 0) {
        const count = appointments.pending;
        items.push({
            key: 'pending',
            text: `${count} ${pluralize(count, ['запись ждёт', 'записи ждут', 'записей ждут'])} подтверждения`,
            to: '/appointments',
            urgent: false,
        });
    }

    return items;
}
