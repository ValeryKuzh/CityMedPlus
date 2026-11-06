import React from 'react';
import { Link } from 'react-router-dom';
import { getLocationTitle, type IBookingConfirmation } from '@/entities/booking';
import { MAIN_PHONE, ROUTES } from '@/shared/config';
import { formatDayLong, formatPhoneHref, timePart } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import styles from './AppointmentPage.module.css';

interface IBookingSuccessProps {
    confirmation: IBookingConfirmation;
    onBookAnother: () => void;
}

/** Пациент записан: что, когда, куда идти и что будет дальше. */
export const BookingSuccess: React.FC<IBookingSuccessProps> = ({ confirmation, onBookAnother }) => (
    <section className={styles.success}>
        <span className={styles.successIcon}>
            <Icon name="check" size={32} strokeWidth={2.4} />
        </span>
        <h2 className={styles.successTitle}>Вы записаны</h2>
        <dl className={styles.successFacts}>
            <div>
                <dt>Когда</dt>
                <dd>
                    {formatDayLong(confirmation.startAt.slice(0, 10))}, {timePart(confirmation.startAt)}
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
        <div className={styles.formActions}>
            <Link to={ROUTES.home} className="btn btn--primary">
                На главную
            </Link>
            <button type="button" className="btn btn--ghost" onClick={onBookAnother}>
                Записаться ещё
            </button>
        </div>
    </section>
);
