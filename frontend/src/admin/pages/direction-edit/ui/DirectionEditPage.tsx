import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { IDirectionDetails } from '@/entities/catalog';
import { ENV, ROUTES } from '@/shared/config';
import { isNotFoundError, pluralize, useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { doctorsAdminApi } from '@/admin/features/manage-doctors';
import {
    catalogAdminApi,
    DirectionForm,
    directionFormToRequest,
    directionToFormValues,
    emptyDirectionForm,
    type DirectionFormErrors,
    type IDirectionFormValues,
} from '@/admin/features/manage-catalog';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { formStyles as styles } from '@/admin/shared/ui/form-layout';
import { PageHeader } from '@/admin/shared/ui/page-header';

/**
 * Направление медцентра и специальность врачей — одно и то же. Направление живёт в Catalog API,
 * специальность — в Doctor API; при сохранении держим её название и описание такими же,
 * как у направления, и создаём её, если её ещё нет.
 */
async function syncSpecialty(direction: IDirectionDetails): Promise<number> {
    const body = { name: direction.title, description: direction.description ?? null };

    if (direction.specialtyId) {
        try {
            await doctorsAdminApi.updateSpecialty(direction.specialtyId, body);
            return direction.specialtyId;
        } catch (error) {
            // Специальность удалили в обход админки — подберём или создадим заново
            if (!isNotFoundError(error)) throw error;
        }
    }

    const specialties = await doctorsAdminApi.getSpecialties();
    const sameName = specialties.find((item) => item.name.trim().toLowerCase() === direction.title.trim().toLowerCase());
    if (sameName) {
        await doctorsAdminApi.updateSpecialty(sameName.id, body);
        return sameName.id;
    }
    return (await doctorsAdminApi.createSpecialty(body)).id;
}

/** Создание (/services/directions/new) и правка (/services/directions/:id) направления. */
export const DirectionEditPage: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === 'new';
    const directionId = Number(id);

    // Новому направлению нужен список — чтобы поставить его в конец каталога
    const directions = useAsyncData(`admin-directions-for:${id}`, () =>
        isNew ? catalogAdminApi.getDirections() : Promise.resolve([]),
    );
    const direction = useAsyncData(`admin-direction:${id}`, () =>
        isNew ? Promise.resolve(null) : catalogAdminApi.getDirection(directionId),
    );
    const specialtyId = direction.data?.id === directionId ? (direction.data.specialtyId ?? null) : null;
    const doctors = useAsyncData(`admin-direction-doctors:${specialtyId ?? 'none'}`, () =>
        specialtyId ? doctorsAdminApi.getBySpecialty(specialtyId) : Promise.resolve([]),
    );

    const [submitting, setSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState<DirectionFormErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);

    const backTo = isNew ? '/services' : `/services?direction=${directionId}`;
    const back = (
        <Link to={backTo} className={styles.back}>
            <Icon name="arrowLeft" size={16} strokeWidth={2.2} />
            Услуги и цены
        </Link>
    );

    const showError = (text: string) => {
        setSubmitError(text);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (values: IDirectionFormValues) => {
        setSubmitting(true);
        setServerErrors({});
        setSubmitError(null);

        let saved: IDirectionDetails;
        try {
            const request = directionFormToRequest(values, direction.data?.specialtyId ?? null);
            saved = isNew ? await catalogAdminApi.createDirection(request) : await catalogAdminApi.updateDirection(directionId, request);
        } catch (error) {
            const fieldErrors = getValidationErrors(error);
            setServerErrors(fieldErrors);
            showError(Object.keys(fieldErrors).length > 0 ? 'Проверьте отмеченные поля.' : getApiErrorMessage(error, 'Не удалось сохранить.'));
            setSubmitting(false);
            return;
        }

        try {
            const linkedId = await syncSpecialty(saved);
            if (linkedId !== saved.specialtyId) {
                saved = await catalogAdminApi.updateDirection(
                    saved.id,
                    directionFormToRequest({ ...values, slug: saved.slug }, linkedId),
                );
            }
        } catch (error) {
            showError(`Направление сохранено, но в карточках специалистов не обновилось: ${getApiErrorMessage(error)} Нажмите «Сохранить» ещё раз.`);
            if (isNew) {
                navigate(`/services/directions/${saved.id}`, { replace: true });
            } else {
                direction.retry();
            }
            setSubmitting(false);
            return;
        }

        navigate(`/services?direction=${saved.id}`, {
            state: { message: `«${saved.title}»: ${isNew ? 'направление создано' : 'изменения сохранены'}.` },
        });
    };

    const handleDelete = async () => {
        const existing = direction.data;
        if (!existing) return;

        if (existing.services.length > 0) {
            showError(
                `В направлении ${existing.services.length} ${pluralize(existing.services.length, ['услуга', 'услуги', 'услуг'])} — удалите их или перенесите в другое направление. ` +
                    'Если направление просто не нужно на сайте, выключите «Показывать на сайте».',
            );
            return;
        }
        const linkedDoctors = doctors.data ?? [];
        if (linkedDoctors.length > 0) {
            showError(
                `Это направление выбрано у ${linkedDoctors.length} ${pluralize(linkedDoctors.length, ['специалиста', 'специалистов', 'специалистов'])} — ` +
                    'сначала уберите его в их карточках в разделе «Специалисты».',
            );
            return;
        }
        if (!window.confirm(`Удалить направление «${existing.title}»? Это нельзя отменить.`)) return;

        setSubmitting(true);
        try {
            const sharing = existing.specialtyId
                ? (await catalogAdminApi.getDirectionsBySpecialty(existing.specialtyId)).filter((item) => item.id !== existing.id)
                : [];
            if (existing.specialtyId && sharing.length === 0) {
                try {
                    await doctorsAdminApi.deleteSpecialty(existing.specialtyId);
                } catch (error) {
                    if (!isNotFoundError(error)) throw error;
                }
            }
            await catalogAdminApi.deleteDirection(existing.id);
            const kept =
                sharing.length > 0
                    ? ` Специальность осталась: ею пользуется ${sharing.length === 1 ? 'направление' : 'направления'} ${sharing.map((item) => `«${item.title}»`).join(', ')}.`
                    : '';
            navigate('/services', { state: { message: `Направление «${existing.title}» удалено.${kept}` } });
        } catch (error) {
            showError(getApiErrorMessage(error, 'Не удалось удалить направление.'));
        } finally {
            setSubmitting(false);
        }
    };

    const title = isNew ? 'Новое направление' : 'Направление';
    const loadError = direction.error ?? directions.error ?? doctors.error;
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
                            direction.retry();
                            directions.retry();
                            doctors.retry();
                        }}
                    >
                        Повторить
                    </button>
                </div>
            </>
        );
    }

    if (direction.isLoading || !directions.data) {
        return (
            <>
                <PageHeader title={isNew ? title : 'Загружаем…'} back={back} />
                <div className={styles.state}>Загружаем…</div>
            </>
        );
    }

    const existing = direction.data;
    const nextSortOrder = directions.data.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 10;
    const initialValues = existing ? directionToFormValues(existing) : emptyDirectionForm(nextSortOrder);

    return (
        <>
            <PageHeader
                title={existing ? existing.title : title}
                description={
                    existing
                        ? `${existing.services.length} ${pluralize(existing.services.length, ['услуга', 'услуги', 'услуг'])} · страница /directions/${existing.slug}`
                        : 'Новое направление.'
                }
                back={back}
                actions={
                    existing?.isActive && (
                        <a href={`${ENV.SITE_URL}${ROUTES.directions}/${existing.slug}`} className="btn btn--ghost btn--sm" target="_blank" rel="noopener noreferrer">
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

            <DirectionForm
                key={existing?.id ?? 'new'}
                initialValues={initialValues}
                doctors={existing ? (doctors.data ?? []) : null}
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
