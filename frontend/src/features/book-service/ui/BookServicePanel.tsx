import React, { useEffect, useRef, useState } from 'react';
import { bookingApi, getBookingError, type IBookingConfirmation, type ISlot } from '@/entities/booking';
import type { IMedicalService } from '@/entities/catalog';
import { useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { BookingForm } from './BookingForm';
import { BookingSuccess } from './BookingSuccess';
import { TimePicker } from './TimePicker';
import { WaitlistForm } from './WaitlistForm';
import styles from './BookService.module.css';

interface IBookServicePanelProps {
    service: IMedicalService;
    /** Специалист заранее (например, со страницы специалиста); undefined — любой */
    initialDoctorId?: number;
    onClose: () => void;
}

/** Запись на услугу прямо в прайсе: время → контакты → «Вы записаны». Лист ожидания, если времени нет. */
export const BookServicePanel: React.FC<IBookServicePanelProps> = ({ service, initialDoctorId, onClose }) => {
    const [doctorId, setDoctorId] = useState(initialDoctorId);
    const [version, setVersion] = useState(0);
    const [day, setDay] = useState<string | null>(null);
    const [selected, setSelected] = useState<ISlot | null>(null);
    const [waitlistOpen, setWaitlistOpen] = useState(false);
    const [confirmation, setConfirmation] = useState<IBookingConfirmation | null>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const contactsRef = useRef<HTMLElement>(null);

    const slots = useAsyncData(`book-slots:${service.id}:${version}`, () => bookingApi.getSlots({ serviceId: service.id }));

    useEffect(() => {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, [confirmation]);

    useEffect(() => {
        if (selected) contactsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, [selected]);

    const all = slots.data ?? [];
    const doctors = [...new Map(all.map((slot) => [slot.doctorId, slot.doctorName])).entries()].map(([id, name]) => ({ id, name }));
    const doctorSlots = doctorId ? all.filter((slot) => slot.doctorId === doctorId) : all;

    const changeDoctor = (id: number | undefined) => {
        setDoctorId(id);
        setSelected(null);
    };

    if (confirmation) {
        return (
            <div ref={panelRef} className={styles.panel}>
                <BookingSuccess confirmation={confirmation} onDone={onClose} />
            </div>
        );
    }

    return (
        <div ref={panelRef} className={styles.panel}>
            {waitlistOpen ? (
                <WaitlistForm
                    serviceId={service.id}
                    serviceTitle={service.title}
                    doctors={doctors}
                    defaultDoctorId={doctorId}
                    onCancel={() => setWaitlistOpen(false)}
                />
            ) : (
                <>
                    <section className={styles.panelSection}>
                        <h3 className={styles.sectionTitle}>
                            <span className={styles.stepNumber}>1</span>
                            Специалист и время
                        </h3>
                        {slots.error ? (
                            <p className={styles.formError} role="alert">
                                <Icon name="alert" size={18} strokeWidth={2.2} />
                                {getBookingError(slots.error).message}
                            </p>
                        ) : !slots.data || slots.isLoading ? (
                            <p className={styles.muted}>Ищем свободное время…</p>
                        ) : doctorSlots.length === 0 ? (
                            <div className={styles.empty}>
                                <p>
                                    {doctorId && all.length > 0
                                        ? 'У этого специалиста нет свободного времени на эту услугу в ближайший месяц.'
                                        : 'На эту услугу нет свободного времени в ближайший месяц.'}
                                </p>
                                <div className={styles.formActions}>
                                    <button type="button" className="btn btn--accent btn--sm" onClick={() => setWaitlistOpen(true)}>
                                        Встать в лист ожидания
                                    </button>
                                    {doctorId && all.length > 0 && (
                                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => changeDoctor(undefined)}>
                                            Показать других специалистов
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <>
                                <TimePicker
                                    slots={all}
                                    doctorId={doctorId}
                                    onDoctorChange={changeDoctor}
                                    day={day}
                                    onDayChange={(next) => {
                                        setDay(next);
                                        setSelected((current) => (current && current.startAt.startsWith(next) ? current : null));
                                    }}
                                    selected={selected}
                                    onSelect={setSelected}
                                />
                                <button type="button" className={styles.link} onClick={() => setWaitlistOpen(true)}>
                                    Нет подходящего времени? Встаньте в лист ожидания
                                </button>
                            </>
                        )}
                    </section>

                    {selected && (
                        <section className={styles.panelSection} ref={contactsRef}>
                            <h3 className={styles.sectionTitle}>
                                <span className={styles.stepNumber}>2</span>
                                Ваши контакты
                            </h3>
                            <BookingForm
                                key={`${selected.doctorId}:${selected.startAt}`}
                                serviceId={service.id}
                                serviceTitle={service.title}
                                slot={selected}
                                onBooked={setConfirmation}
                                onSlotTaken={() => {
                                    setSelected(null);
                                    setVersion((value) => value + 1);
                                }}
                            />
                        </section>
                    )}
                </>
            )}
        </div>
    );
};
