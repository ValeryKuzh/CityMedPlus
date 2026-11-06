import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { bookingApi, getBookingError, type IBookingConfirmation, type ISlot } from '@/entities/booking';
import { catalogApi, formatPrice } from '@/entities/catalog';
import { doctorApi, getDoctorFullName } from '@/entities/doctor';
import { MAIN_PHONE, SITE_SECTIONS } from '@/shared/config';
import { formatPhoneHref, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import { BookingForm } from './BookingForm';
import { BookingSuccess } from './BookingSuccess';
import { ServicePicker } from './ServicePicker';
import { TimePicker } from './TimePicker';
import { WaitlistForm } from './WaitlistForm';
import styles from './AppointmentPage.module.css';

/**
 * Онлайн-запись: услуга → специалист и время → контакты.
 * Выбор хранится в адресе (?serviceId=…&doctorId=…): со страницы специалиста или услуги приходят уже с выбором.
 */
export const AppointmentPage: React.FC = () => {
    const [params, setParams] = useSearchParams();
    const serviceId = Number(params.get('serviceId')) || null;
    const doctorId = Number(params.get('doctorId')) || undefined;

    const [slotsVersion, setSlotsVersion] = useState(0);
    const [day, setDay] = useState<string | null>(null);
    const [selected, setSelected] = useState<ISlot | null>(null);
    const [waitlistOpen, setWaitlistOpen] = useState(false);
    const [confirmation, setConfirmation] = useState<IBookingConfirmation | null>(null);
    const contactsRef = useRef<HTMLElement>(null);

    const priceList = useAsyncData('catalog-price-list', () => catalogApi.getPriceList());
    const doctor = useAsyncData(`appointment-doctor:${doctorId ?? 'any'}`, () =>
        doctorId ? doctorApi.getDoctorById(doctorId).catch(() => null) : Promise.resolve(null),
    );
    const slots = useAsyncData(`appointment-slots:${serviceId ?? 'none'}:${slotsVersion}`, () =>
        serviceId ? bookingApi.getSlots({ serviceId }) : Promise.resolve([]),
    );

    // Только услуги с онлайн-записью; пришли со страницы специалиста — только его направления
    const groups = useMemo(() => {
        const specialtyIds = doctor.data ? new Set(doctor.data.specialties.map((specialty) => specialty.id)) : null;
        return (priceList.data ?? [])
            .filter((group) => !specialtyIds || (group.specialtyId != null && specialtyIds.has(group.specialtyId)))
            .map((group) => ({ ...group, services: group.services.filter((service) => service.isOnlineBookable) }))
            .filter((group) => group.services.length > 0);
    }, [priceList.data, doctor.data]);

    const service = useMemo(
        () => (priceList.data ?? []).flatMap((group) => group.services).find((item) => item.id === serviceId) ?? null,
        [priceList.data, serviceId],
    );

    const updateParams = (next: { serviceId?: number | null; doctorId?: number }) => {
        const result: Record<string, string> = {};
        const nextService = next.serviceId === undefined ? serviceId : next.serviceId;
        const nextDoctor = 'doctorId' in next ? next.doctorId : doctorId;
        if (nextService) result.serviceId = String(nextService);
        if (nextDoctor) result.doctorId = String(nextDoctor);
        setParams(result, { replace: true });
        setSelected(null);
        setWaitlistOpen(false);
    };

    // Единственная услуга (например, у специалиста одна консультация) — выбираем сразу
    const singleServiceId = groups.length === 1 && groups[0].services.length === 1 ? groups[0].services[0].id : null;
    useEffect(() => {
        if (!serviceId && singleServiceId) {
            setParams(doctorId ? { serviceId: String(singleServiceId), doctorId: String(doctorId) } : { serviceId: String(singleServiceId) }, { replace: true });
        }
    }, [serviceId, singleServiceId, doctorId, setParams]);

    useEffect(() => {
        if (selected) contactsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [selected]);

    const doctorsOfService = useMemo(() => {
        const map = new Map<number, string>();
        (slots.data ?? []).forEach((slot) => map.set(slot.doctorId, slot.doctorName));
        return [...map].map(([id, name]) => ({ id, name }));
    }, [slots.data]);

    const doctorSlots = (slots.data ?? []).filter((slot) => !doctorId || slot.doctorId === doctorId);
    const loadError = priceList.error ?? slots.error;

    const restart = () => {
        setConfirmation(null);
        setParams({}, { replace: true });
        setSelected(null);
        setDay(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <>
            <PageIntro
                title={SITE_SECTIONS.appointment.title}
                lead="Выберите услугу, специалиста и удобное время — администратор перезвонит и подтвердит запись."
                icon={<Icon name="calendar" size={30} />}
            />

            <div className={`container ${styles.body}`}>
                {confirmation ? (
                    <BookingSuccess confirmation={confirmation} onBookAnother={restart} />
                ) : (
                    <div className={styles.layout}>
                        <div className={styles.steps}>
                            {loadError && (
                                <p className={styles.formError} role="alert">
                                    <Icon name="alert" size={18} strokeWidth={2.2} />
                                    {getBookingError(loadError).message}
                                </p>
                            )}

                            <section className={styles.step}>
                                <h2 className={styles.stepTitle}>
                                    <span className={styles.stepNumber}>1</span>
                                    Услуга
                                </h2>
                                {doctor.data && (
                                    <p className={styles.doctorBanner}>
                                        Запись к специалисту: <strong>{getDoctorFullName(doctor.data)}</strong>
                                        <button type="button" className={styles.link} onClick={() => updateParams({ doctorId: undefined })}>
                                            к любому специалисту
                                        </button>
                                    </p>
                                )}
                                {service ? (
                                    <div className={styles.chosen}>
                                        <div>
                                            <strong>{service.title}</strong>
                                            <span className={styles.muted}>
                                                {service.directionTitle} · {formatPrice(service.price, service.isPriceFrom)}
                                            </span>
                                        </div>
                                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => updateParams({ serviceId: null })}>
                                            Изменить
                                        </button>
                                    </div>
                                ) : priceList.data ? (
                                    <ServicePicker groups={groups} onSelect={(id) => updateParams({ serviceId: id })} />
                                ) : (
                                    <p className={styles.muted}>Загружаем услуги…</p>
                                )}
                            </section>

                            {service && (
                                <section className={styles.step}>
                                    <h2 className={styles.stepTitle}>
                                        <span className={styles.stepNumber}>2</span>
                                        Специалист и время
                                    </h2>
                                    {waitlistOpen ? (
                                        <WaitlistForm
                                            serviceId={service.id}
                                            serviceTitle={service.title}
                                            doctors={doctorsOfService}
                                            defaultDoctorId={doctorId}
                                            onCancel={() => setWaitlistOpen(false)}
                                        />
                                    ) : !slots.data || slots.isLoading ? (
                                        <p className={styles.muted}>Ищем свободное время…</p>
                                    ) : doctorSlots.length === 0 ? (
                                        <div className={styles.empty}>
                                            <p>
                                                {doctorId && slots.data.length > 0
                                                    ? 'У этого специалиста нет свободного времени на эту услугу в ближайший месяц.'
                                                    : 'На эту услугу нет свободного времени в ближайший месяц.'}
                                            </p>
                                            <div className={styles.formActions}>
                                                <button type="button" className="btn btn--accent btn--sm" onClick={() => setWaitlistOpen(true)}>
                                                    Встать в лист ожидания
                                                </button>
                                                {doctorId && slots.data.length > 0 && (
                                                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => updateParams({ doctorId: undefined })}>
                                                        Показать других специалистов
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <TimePicker
                                                slots={slots.data}
                                                doctorId={doctorId}
                                                onDoctorChange={(id) => updateParams({ doctorId: id })}
                                                day={day}
                                                onDayChange={(next) => {
                                                    setDay(next);
                                                    setSelected(null);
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
                            )}

                            {service && selected && !waitlistOpen && (
                                <section className={styles.step} ref={contactsRef}>
                                    <h2 className={styles.stepTitle}>
                                        <span className={styles.stepNumber}>3</span>
                                        Ваши контакты
                                    </h2>
                                    <BookingForm
                                        key={`${selected.doctorId}:${selected.startAt}`}
                                        serviceId={service.id}
                                        serviceTitle={service.title}
                                        slot={selected}
                                        onBooked={(result) => {
                                            setConfirmation(result);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                        onSlotTaken={() => setSlotsVersion((version) => version + 1)}
                                    />
                                </section>
                            )}
                        </div>

                        <aside className={styles.aside}>
                            <h2 className={styles.asideTitle}>Как проходит запись</h2>
                            <ol className={styles.howto}>
                                <li>Выбираете услугу и удобное время</li>
                                <li>Администратор звонит и подтверждает запись</li>
                                <li>Приходите в назначенное время — без очереди</li>
                            </ol>
                            <p className={styles.muted}>Удобнее по телефону?</p>
                            <a href={formatPhoneHref(MAIN_PHONE.number)} className="btn btn--ghost btn--sm">
                                <Icon name="phone" />
                                {MAIN_PHONE.number}
                            </a>
                        </aside>
                    </div>
                )}
            </div>
        </>
    );
};
