import React from 'react';
import { ServicePriceRow, type IMedicalService } from '@/entities/catalog';
import { Icon } from '@/shared/ui/icon';
import { BookServicePanel } from './BookServicePanel';
import styles from './BookService.module.css';

interface IBookableServiceRowProps {
    service: IMedicalService;
    /** Раскрыта ли запись под строкой — на странице открыта одна строка */
    open: boolean;
    onToggle: (open: boolean) => void;
    showDirection?: boolean;
    /** Специалист заранее — например, пришли со страницы специалиста */
    doctorId?: number;
}

/** Строка прайса с записью прямо в ней: «Записаться» раскрывает форму заявки: даты, часть дня и телефон. */
export const BookableServiceRow: React.FC<IBookableServiceRowProps> = ({ service, open, onToggle, showDirection, doctorId }) => (
    <ServicePriceRow
        id={`service-${service.id}`}
        service={service}
        showDirection={showDirection}
        expanded={open}
        action={
            service.isOnlineBookable && service.durationMinutes ? (
                <button
                    type="button"
                    className={`${styles.bookButton} ${open ? styles.bookButtonOn : ''}`}
                    aria-expanded={open}
                    onClick={() => onToggle(!open)}
                >
                    <Icon name="calendar" size={17} strokeWidth={2.2} />
                    {open ? 'Свернуть' : 'Записаться'}
                    <Icon name="chevronDown" size={16} strokeWidth={2.4} />
                </button>
            ) : null
        }
    >
        {open && <BookServicePanel service={service} initialDoctorId={doctorId} onClose={() => onToggle(false)} />}
    </ServicePriceRow>
);
