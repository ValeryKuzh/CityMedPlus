import React, { useState } from 'react';
import { invalidateAboutPage, invalidateInsurancePage } from '@/entities/info-page';
import { ENV, ROUTES } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { aboutToForm, formToAbout, formToInsurance, insuranceToForm, pagesAdminApi, PageForm, type IPageFormValues } from '@/admin/features/manage-pages';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { Banner } from '@/admin/shared/ui/banner';
import { StateBlock } from '@/admin/shared/ui/state-block';

export type InfoPageKind = 'about' | 'insurance';

type Message = { type: 'success' | 'error'; text: string };

const KINDS = {
    about: {
        label: 'О центре',
        path: ROUTES.about,
        load: async () => aboutToForm(await pagesAdminApi.getAbout()),
        save: (values: IPageFormValues) => pagesAdminApi.saveAbout(formToAbout(values)),
        invalidate: invalidateAboutPage,
    },
    insurance: {
        label: 'ДМС',
        path: ROUTES.insurance,
        load: async () => insuranceToForm(await pagesAdminApi.getInsurance()),
        save: (values: IPageFormValues) => pagesAdminApi.saveInsurance(formToInsurance(values)),
        invalidate: invalidateInsurancePage,
    },
} as const;

/** Редактор одной страницы сайта. Панели остаются смонтированными при смене вкладки, чтобы не терять набранное. */
export const InfoPagePanel: React.FC<{ kind: InfoPageKind }> = ({ kind }) => {
    const config = KINDS[kind];
    const [version, setVersion] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState<Message | null>(null);
    const page = useAsyncData(`admin-page:${kind}:${version}`, config.load);
    const initialValues = page.data ?? null;

    const handleSubmit = async (values: IPageFormValues) => {
        setSubmitting(true);
        setMessage(null);
        try {
            await config.save(values);
            config.invalidate();
            setMessage({ type: 'success', text: `Страница «${config.label}» сохранена` });
            setVersion((value) => value + 1);
        } catch (error) {
            const fields = Object.values(getValidationErrors(error));
            setMessage({ type: 'error', text: fields.length > 0 ? `Сервер не принял: ${fields.join(' ')}` : getApiErrorMessage(error, 'Не удалось сохранить страницу.') });
        } finally {
            setSubmitting(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <>
            {message && (
                <Banner type={message.type} onClose={() => setMessage(null)}>
                    {message.text}
                    {message.type === 'success' && (
                        <>
                            {'. '}
                            <a href={`${ENV.SITE_URL}${config.path}`} target="_blank" rel="noopener noreferrer">
                                Посмотреть на сайте
                            </a>
                        </>
                    )}
                </Banner>
            )}

            {page.error ? (
                <StateBlock onRetry={page.retry}>
                    <p>{getApiErrorMessage(page.error, 'Не удалось загрузить страницу.')}</p>
                </StateBlock>
            ) : page.isLoading || !initialValues ? (
                <StateBlock>Загружаем страницу…</StateBlock>
            ) : (
                <PageForm
                    key={version}
                    idPrefix={kind}
                    initialValues={initialValues}
                    withInsurers={kind === 'insurance'}
                    submitting={submitting}
                    onSubmit={handleSubmit}
                    onCancel={() => setVersion((value) => value + 1)}
                />
            )}
        </>
    );
};
