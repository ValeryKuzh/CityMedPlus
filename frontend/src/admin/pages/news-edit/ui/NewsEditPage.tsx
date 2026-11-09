import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ENV } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import { EMPTY_NEWS_FORM, formToRequest, newsAdminApi, newsToForm, NewsForm, type INewsFormValues, type NewsFormErrors } from '@/admin/features/manage-news';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { Banner } from '@/admin/shared/ui/banner';
import { ConfirmDialog } from '@/admin/shared/ui/confirm-dialog';
import { formStyles } from '@/admin/shared/ui/form-layout';
import { PageHeader } from '@/admin/shared/ui/page-header';
import { StateBlock } from '@/admin/shared/ui/state-block';

/** Создание (/news/new) и правка (/news/:id) статьи. */
export const NewsEditPage: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === undefined;
    const newsId = Number(id);

    const news = useAsyncData(`admin-news:${id}`, () => (isNew ? Promise.resolve(null) : newsAdminApi.getById(newsId)));
    const [submitting, setSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState<NewsFormErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const back = (
        <Link to="/news" className={formStyles.back}>
            <Icon name="arrowLeft" size={16} strokeWidth={2.2} />
            Все новости
        </Link>
    );

    const showError = (text: string) => {
        setSubmitError(text);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSubmit = async (values: INewsFormValues) => {
        setSubmitting(true);
        setServerErrors({});
        setSubmitError(null);

        let savedId = newsId;
        try {
            const request = formToRequest(values);
            if (isNew) {
                savedId = (await newsAdminApi.create(request)).id;
            } else {
                await newsAdminApi.update(newsId, request);
            }
        } catch (error) {
            const fieldErrors = getValidationErrors(error) as NewsFormErrors;
            setServerErrors(fieldErrors);
            showError(Object.keys(fieldErrors).length > 0 ? 'Проверьте отмеченные поля.' : getApiErrorMessage(error, 'Не удалось сохранить.'));
            setSubmitting(false);
            return;
        }

        // Обложка загружается после статьи: у новой статьи id появляется только после сохранения
        try {
            if (values.coverFile) {
                await newsAdminApi.uploadCover(savedId, values.coverFile);
            } else if (values.removeCover && values.coverUrl) {
                await newsAdminApi.deleteCover(savedId);
            }
        } catch (coverError) {
            showError(`Новость сохранена, но обложка не обновилась: ${getApiErrorMessage(coverError)}`);
            // Дальше правим уже созданную статью, а не создаём вторую
            if (isNew) navigate(`/news/${savedId}`, { replace: true });
            else news.retry();
            setSubmitting(false);
            return;
        }

        navigate('/news', { state: { message: `Новость «${values.title.trim()}» ${isNew ? 'создана' : 'сохранена'}.` } });
    };

    const handleDelete = async () => {
        const existing = news.data;
        if (!existing) return;
        setDeleting(true);
        setDeleteError(null);
        try {
            await newsAdminApi.remove(existing.id);
            navigate('/news', { state: { message: `Новость «${existing.title}» удалена.` } });
        } catch (error) {
            setDeleteError(getApiErrorMessage(error, 'Не удалось удалить новость.'));
            setDeleting(false);
        }
    };

    if (news.error) {
        return (
            <>
                <PageHeader title={isNew ? 'Новая новость' : 'Новость'} back={back} />
                <StateBlock onRetry={news.retry}>
                    <p>{getApiErrorMessage(news.error, 'Не удалось загрузить новость.')}</p>
                </StateBlock>
            </>
        );
    }

    if (news.isLoading) {
        return (
            <>
                <PageHeader title={isNew ? 'Новая новость' : 'Загружаем…'} back={back} />
                <StateBlock>Загружаем…</StateBlock>
            </>
        );
    }

    const existing = news.data;

    return (
        <>
            <PageHeader
                title={existing ? existing.title : 'Новая новость'}
                description={existing ? undefined : 'Статья для раздела новостей. Сначала можно сохранить черновик.'}
                back={back}
                actions={
                    existing?.isPublished && (
                        <a href={`${ENV.SITE_URL}/news/${existing.id}`} className="btn btn--ghost btn--sm" target="_blank" rel="noopener noreferrer">
                            Посмотреть на сайте
                            <Icon name="arrowUpRight" size={16} strokeWidth={2.2} />
                        </a>
                    )
                }
            />

            {submitError && <Banner type="error">{submitError}</Banner>}

            <NewsForm
                key={existing ? `${existing.id}:${existing.updatedAt}` : 'new'}
                initialValues={existing ? newsToForm(existing) : EMPTY_NEWS_FORM}
                isNew={isNew}
                submitting={submitting}
                serverErrors={serverErrors}
                onSubmit={handleSubmit}
                onCancel={() => navigate('/news')}
                onDelete={existing ? () => setConfirmingDelete(true) : undefined}
            />

            {confirmingDelete && existing && (
                <ConfirmDialog
                    title="Удалить новость?"
                    confirmLabel="Удалить"
                    busy={deleting}
                    error={deleteError}
                    onConfirm={() => void handleDelete()}
                    onClose={() => !deleting && setConfirmingDelete(false)}
                >
                    <p>Новость «{existing.title}» и её обложка будут удалены навсегда. Вернуть их не получится.</p>
                </ConfirmDialog>
            )}
        </>
    );
};
