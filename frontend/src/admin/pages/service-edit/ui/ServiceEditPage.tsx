import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ENV, ROUTES } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import {
    catalogAdminApi,
    emptyServiceForm,
    ServiceForm,
    serviceFormToRequest,
    serviceToFormValues,
    type IServiceFormValues,
    type ServiceFormErrors,
} from '@/admin/features/manage-catalog';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { formStyles as styles } from '@/admin/shared/ui/form-layout';
import { PageHeader } from '@/admin/shared/ui/page-header';

/** Создание (/services/items/new?direction=ID) и правка (/services/items/:id) услуги. */
export const ServiceEditPage: React.FC = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const isNew = id === 'new';
    const serviceId = Number(id);
    const presetDirectionId = Number(searchParams.get('direction')) || null;

    const directions = useAsyncData('admin-directions', () => catalogAdminApi.getDirections());
    // Новой услуге нужен список — чтобы поставить её в конец своего направления
    const services = useAsyncData(`admin-services-for:${id}`, () => (isNew ? catalogAdminApi.getServices() : Promise.resolve([])));
    const service = useAsyncData(`admin-service:${id}`, () => (isNew ? Promise.resolve(null) : catalogAdminApi.getService(serviceId)));

    const [submitting, setSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState<ServiceFormErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);

    const backDirectionId = service.data?.directionId ?? presetDirectionId;
    const backTo = backDirectionId ? `/services?direction=${backDirectionId}` : '/services';
    const back = (
        <Link to={backTo} className={styles.back}>
            <Icon name="arrowLeft" size={16} strokeWidth={2.2} />
            {service.data?.directionTitle ?? 'Услуги'}
        </Link>
    );

    const showError = (text: string) => {
        setSubmitError(text);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (values: IServiceFormValues) => {
        setSubmitting(true);
        setServerErrors({});
        setSubmitError(null);

        try {
            const request = serviceFormToRequest(values);
            const saved = isNew ? await catalogAdminApi.createService(request) : await catalogAdminApi.updateService(serviceId, request);

            navigate(`/services?direction=${saved.directionId}`, {
                state: { message: `«${saved.title}»: ${isNew ? 'услуга добавлена' : 'изменения сохранены'}.` },
            });
        } catch (error) {
            const fieldErrors = getValidationErrors(error);
            setServerErrors(fieldErrors);
            showError(Object.keys(fieldErrors).length > 0 ? 'Проверьте отмеченные поля.' : getApiErrorMessage(error, 'Не удалось сохранить.'));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        const existing = service.data;
        if (!existing) return;
        if (!window.confirm(`Удалить услугу «${existing.title}»? Это нельзя отменить. Чтобы временно убрать её с сайта, достаточно выключить «Показывать на сайте».`)) {
            return;
        }

        setSubmitting(true);
        try {
            await catalogAdminApi.deleteService(existing.id);
            navigate(`/services?direction=${existing.directionId}`, { state: { message: `Услуга «${existing.title}» удалена.` } });
        } catch (error) {
            showError(getApiErrorMessage(error, 'Не удалось удалить услугу.'));
        } finally {
            setSubmitting(false);
        }
    };

    const title = isNew ? 'Новая услуга' : 'Услуга';
    const loadError = service.error ?? directions.error ?? services.error;
    if (loadError) {
        return (
            <>
                <PageHeader title={title} back={back} />
                <div className={styles.state}>
                    <p>{getApiErrorMessage(loadError, 'Не удалось загрузить данные.')}</p>
                    <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => {
                            service.retry();
                            directions.retry();
                            services.retry();
                        }}
                    >
                        Повторить
                    </button>
                </div>
            </>
        );
    }

    if (service.isLoading || !directions.data || !services.data) {
        return (
            <>
                <PageHeader title={isNew ? title : 'Загружаем…'} back={back} />
                <div className={styles.state}>Загружаем…</div>
            </>
        );
    }

    if (directions.data.length === 0) {
        return (
            <>
                <PageHeader title={title} back={back} />
                <div className={styles.state}>
                    <p>Сначала создайте направление — каждая услуга относится к одному из них.</p>
                    <Link to="/services/directions/new" className="btn btn--accent btn--sm">
                        Создать направление
                    </Link>
                </div>
            </>
        );
    }

    const existing = service.data;
    const directionId = presetDirectionId && directions.data.some((item) => item.id === presetDirectionId) ? presetDirectionId : null;
    const nextSortOrder =
        services.data.filter((item) => item.directionId === directionId).reduce((max, item) => Math.max(max, item.sortOrder), 0) + 10;
    const initialValues = existing ? serviceToFormValues(existing) : emptyServiceForm(directionId, nextSortOrder);

    return (
        <>
            <PageHeader
                title={existing ? existing.title : title}
                description={existing ? `Направление «${existing.directionTitle}»` : 'Строка в каталоге и прайс-листе: название, цена и памятка пациенту.'}
                back={back}
                actions={
                    existing?.isActive && (
                        <a
                            href={`${ENV.SITE_URL}${ROUTES.directions}/${existing.directionSlug}`}
                            className="btn btn--ghost btn--sm"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Посмотреть на сайте
                            <Icon name="arrowUpRight" size={16} strokeWidth={2.2} />
                        </a>
                    )
                }
            />

            {submitError && (
                <div className={styles.alert} role="alert">
                    <Icon name="alert" size={18} strokeWidth={2.2} />
                    {submitError}
                </div>
            )}

            <ServiceForm
                key={existing?.id ?? 'new'}
                initialValues={initialValues}
                directions={directions.data}
                isNew={isNew}
                submitting={submitting}
                serverErrors={serverErrors}
                onSubmit={handleSubmit}
                onCancel={() => navigate(backTo)}
                onDelete={existing ? handleDelete : undefined}
            />
        </>
    );
};
