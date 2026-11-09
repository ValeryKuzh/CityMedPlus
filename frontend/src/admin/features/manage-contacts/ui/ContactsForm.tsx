import React, { useRef, useState, type FormEvent } from 'react';
import { Icon } from '@/shared/ui/icon';
import { bookingAdminApi } from '@/admin/features/manage-booking';
import { getApiErrorMessage } from '@/admin/shared/lib';
import { ConfirmDialog } from '@/admin/shared/ui/confirm-dialog';
import { formStyles } from '@/admin/shared/ui/form-layout';
import { nextLocationId } from '../lib/next-location-id';
import { validateContacts } from '../lib/validate-contacts';
import type { ContactErrors } from '../model/contact-errors';
import type { IContactsFormValues } from '../model/contacts-form-values';
import { CONTACTS_LIMITS } from '../model/contacts-limits';
import type { ILocationFormValues } from '../model/location-form-values';
import { GeneralCard } from './GeneralCard';
import { LocationCard } from './LocationCard';
import { SocialsCard } from './SocialsCard';
import styles from './ContactsForm.module.css';

interface IContactsFormProps {
    initialValues: IContactsFormValues;
    submitting: boolean;
    onSubmit: (values: IContactsFormValues) => void;
    onCancel: () => void;
}

/** Форма всех контактов клиники. Помещения не переименовываются по id, а удалить можно только то, где нет кабинетов. */
export const ContactsForm: React.FC<IContactsFormProps> = ({ initialValues, submitting, onSubmit, onCancel }) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState<ContactErrors>({});
    const [submitted, setSubmitted] = useState(false);
    const [checkingId, setCheckingId] = useState<string | null>(null);
    const [blockedText, setBlockedText] = useState<string | null>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const [savedIds] = useState(() => new Set(initialValues.locations.map((location) => location.id)));
    // Все id этой сессии, в том числе удалённые: новому помещению их не отдаём
    const [usedIds] = useState(() => new Set(savedIds));

    const change = (patch: Partial<IContactsFormValues>) => {
        const next = { ...values, ...patch };
        setValues(next);
        if (submitted) setErrors(validateContacts(next));
    };

    const updateLocation = (id: string, next: ILocationFormValues) => change({ locations: values.locations.map((item) => (item.id === id ? next : item)) });

    const setMain = (id: string) => change({ locations: values.locations.map((item) => ({ ...item, isMain: item.id === id })) });

    const addLocation = () => {
        const id = nextLocationId(usedIds);
        usedIds.add(id);
        change({
            locations: [
                ...values.locations,
                { id, title: '', shortTitle: '', hours: values.hours, note: '', isMain: values.locations.length === 0, phones: [{ number: '', kind: 'city', messengers: [] }] },
            ],
        });
    };

    const removeLocation = (id: string) => {
        const rest = values.locations.filter((item) => item.id !== id);
        const needsMain = rest.length > 0 && !rest.some((item) => item.isMain);
        change({ locations: needsMain ? rest.map((item, index) => ({ ...item, isMain: index === 0 })) : rest });
    };

    const requestRemove = async (location: ILocationFormValues) => {
        if (!savedIds.has(location.id)) {
            removeLocation(location.id);
            return;
        }
        setCheckingId(location.id);
        try {
            const rooms = (await bookingAdminApi.getRooms(true)).filter((room) => room.locationId === location.id);
            if (rooms.length > 0) {
                const name = location.title.trim() || location.id;
                setBlockedText(`В помещении «${name}» есть кабинеты: ${rooms.map((room) => room.title).join(', ')}. Сначала удалите их или перенесите на другое помещение.`);
            } else {
                removeLocation(location.id);
            }
        } catch (error) {
            setBlockedText(`Не удалось проверить кабинеты, поэтому помещение осталось. ${getApiErrorMessage(error)}`);
        } finally {
            setCheckingId(null);
        }
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        setSubmitted(true);
        const found = validateContacts(values);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            requestAnimationFrame(() => {
                const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
                first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                first?.focus();
            });
            return;
        }
        onSubmit(values);
    };

    const errorCount = Object.keys(errors).length;

    return (
        <form ref={formRef} className={formStyles.form} onSubmit={handleSubmit} noValidate>
            <div className={formStyles.main}>
                <GeneralCard values={values} errors={errors} onChange={change} />

                <section className={formStyles.card} aria-labelledby="locations-title">
                    <h2 id="locations-title" className={formStyles.cardTitle}>
                        Помещения
                    </h2>
                    <p className={formStyles.cardHint}>У каждого помещения свой ресепшен и телефоны. Кабинеты в расписании привязаны к помещениям.</p>
                    {(errors.locations || errors.main) && (
                        <p className={styles.listError} role="alert">
                            {errors.locations ?? errors.main}
                        </p>
                    )}
                    {values.locations.map((location, index) => (
                        <LocationCard
                            key={location.id}
                            location={location}
                            position={index + 1}
                            errors={errors}
                            checking={checkingId === location.id}
                            onChange={(next) => updateLocation(location.id, next)}
                            onSetMain={() => setMain(location.id)}
                            onRemove={() => void requestRemove(location)}
                        />
                    ))}
                    <div>
                        <button type="button" className="btn btn--ghost btn--sm" disabled={values.locations.length >= CONTACTS_LIMITS.locations} onClick={addLocation}>
                            <Icon name="plus" size={16} strokeWidth={2.4} />
                            Добавить помещение
                        </button>
                    </div>
                </section>

                <SocialsCard socials={values.socials} errors={errors} onChange={(socials) => change({ socials })} />
            </div>

            <aside className={formStyles.side}>
                <div className={formStyles.actions}>
                    <button type="submit" className="btn btn--accent" disabled={submitting}>
                        {submitting ? 'Сохраняем…' : 'Сохранить'}
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
                        Отмена
                    </button>
                    {submitted && errorCount > 0 && (
                        <p className={styles.sideError} role="alert">
                            Проверьте отмеченные поля: {errorCount}
                        </p>
                    )}
                </div>
            </aside>

            {blockedText && (
                <ConfirmDialog title="Помещение нельзя удалить" onClose={() => setBlockedText(null)}>
                    <p>{blockedText}</p>
                </ConfirmDialog>
            )}
        </form>
    );
};
