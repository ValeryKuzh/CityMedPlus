import React from 'react';
import { getLocationTitle, type IBookingConfirmation } from '@/entities/booking';
import { MAIN_PHONE } from '@/shared/config';
import { formatDayLong, formatPhoneHref, timePart } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './BookService.module.css';

interface IBookingSuccessProps {
    confirmation: IBookingConfirmation;
    onDone: () => void;
}

/** Пациент записан: что, когда, куда идти и что будет дальше. */
export const BookingSuccess: React.FC<IBookingSuccessProps> = ({ confirmation, onDone }) => (
    <section className={styles.success} role="status">
        <div className={styles.successHead}>
            <span className={styles.successIcon}>
                <Icon name="check" size={26} strokeWidth={2.4} />
            </span>
            <h3 className={styles.successTitle}>Вы записаны</h3>
        </div>
        <dl className={styles.successFacts}>
            <div>
                <dt>Когда</dt>
                <dd>
                    {formatDayLong(confirmation.startAt.slice(0, 10))}, {timePart(confirmation.startAt)}–{timePart(confirmation.endAt)}
                </dd>
            </div>
            <div>
                <dt>Услуга</dt>
                <dd>{confirmation.serviceTitle}</dd>
            </div>
            <div>
                <dt>Специалист</dt>
                <dd>{confirmation.doctorName}</dd>
            </div>
            <div>
                <dt>Куда</dt>
                <dd>
                    {getLocationTitle(confirmation.locationId)}, {confirmation.roomTitle}
                </dd>
            </div>
        </dl>
        <p className={styles.successNote}>
            Администратор позвонит, чтобы подтвердить запись. Если планы изменятся — позвоните нам:{' '}
            <a href={formatPhoneHref(MAIN_PHONE.number)}>{MAIN_PHONE.number}</a>.
        </p>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onDone}>
            Готово
        </button>
    </section>
);
