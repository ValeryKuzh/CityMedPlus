import React, { useMemo, useState } from 'react';
import { invalidateClinic } from '@/entities/clinic';
import { ENV, ROUTES } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { contactsAdminApi, ContactsForm, contactsToForm, formToContacts, type IContactsFormValues } from '@/admin/features/manage-contacts';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { Banner } from '@/admin/shared/ui/banner';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { StateBlock } from '@/admin/shared/ui/state-block';

type Message = { type: 'success' | 'error'; text: string };

/** Контакты клиники: адрес, помещения с телефонами, соцсети. Данные уходят на сайт после сохранения. */
export const ContactsEditPage: React.FC = () => {
    const [version, setVersion] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState<Message | null>(null);
    const contacts = useAsyncData(`admin-contacts:${version}`, () => contactsAdminApi.get());
    const initialValues = useMemo(() => (contacts.data ? contactsToForm(contacts.data) : null), [contacts.data]);

    const handleSubmit = async (values: IContactsFormValues) => {
        setSubmitting(true);
        setMessage(null);
        try {
            await contactsAdminApi.save(formToContacts(values));
            invalidateClinic();
            setMessage({ type: 'success', text: 'Контакты сохранены' });
            setVersion((value) => value + 1);
        } catch (error) {
            const fields = Object.values(getValidationErrors(error));
            setMessage({ type: 'error', text: fields.length > 0 ? `Сервер не принял: ${fields.join(' ')}` : getApiErrorMessage(error, 'Не удалось сохранить контакты.') });
        } finally {
            setSubmitting(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <>
            <PageHeader title="Контакты" description="Адрес, телефоны и режим работы, которые видят пациенты на сайте." />

            {message && (
                <Banner type={message.type} onClose={() => setMessage(null)}>
                    {message.text}
                    {message.type === 'success' && (
                        <>
                            {'. '}
                            <a href={`${ENV.SITE_URL}${ROUTES.contacts}`} target="_blank" rel="noopener noreferrer">
                                Посмотреть на сайте
                            </a>
                        </>
                    )}
                </Banner>
            )}

            {contacts.error ? (
                <StateBlock onRetry={contacts.retry}>
                    <p>{getApiErrorMessage(contacts.error, 'Не удалось загрузить контакты.')}</p>
                </StateBlock>
            ) : contacts.isLoading || !initialValues ? (
                <StateBlock>Загружаем контакты…</StateBlock>
            ) : (
                <ContactsForm
                    key={version}
                    initialValues={initialValues}
                    submitting={submitting}
                    onSubmit={handleSubmit}
                    onCancel={() => setVersion((value) => value + 1)}
                />
            )}
        </>
    );
};
