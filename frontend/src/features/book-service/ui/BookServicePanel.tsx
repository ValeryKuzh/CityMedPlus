import React, { useEffect, useRef, useState } from 'react';
import type { IMedicalService } from '@/entities/catalog';
import { getMainPhone, useClinic } from '@/entities/clinic';
import { formatPhoneHref } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { AppointmentRequestForm } from './AppointmentRequestForm';
import styles from './BookService.module.css';

interface IBookServicePanelProps {
    service: IMedicalService;
    /** Специалист заранее (например, со страницы специалиста); undefined — любой */
    initialDoctorId?: number;
    onClose: () => void;
}

/** Запись на услугу прямо в прайсе: позвонить или оставить заявку, администратор согласует время. */
export const BookServicePanel: React.FC<IBookServicePanelProps> = ({ service, initialDoctorId, onClose }) => {
    const mainPhone = getMainPhone(useClinic());
    const [formOpen, setFormOpen] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, [formOpen]);

    return (
        <div ref={panelRef} className={styles.panel}>
            {formOpen ? (
                <AppointmentRequestForm serviceId={service.id} doctorId={initialDoctorId} onCancel={() => setFormOpen(false)} />
            ) : (
                <div className={styles.options}>
                    <a href={formatPhoneHref(mainPhone.number)} className={styles.option}>
                        <Icon name="phone" size={22} />
                        <span className={styles.optionTitle}>Позвонить {mainPhone.number}</span>
                        <span className={styles.muted}>Запишем по телефону и сразу подберём время.</span>
                    </a>
                    <button type="button" className={styles.option} onClick={() => setFormOpen(true)}>
                        <Icon name="calendar" size={22} />
                        <span className={styles.optionTitle}>Оставить заявку</span>
                        <span className={styles.muted}>Укажите удобные даты и время, мы перезвоним.</span>
                    </button>
                    <button type="button" className={`${styles.link} ${styles.collapse}`} onClick={onClose}>
                        Свернуть
                    </button>
                </div>
            )}
        </div>
    );
};
