import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getDoctorFullName } from '@/entities/doctor';
import { ENV } from '@/shared/config';
import { useAsyncData } from '@/shared/lib';
import { Icon } from '@/shared/ui/icon';
import {
    DoctorForm,
    EMPTY_DOCTOR_FORM,
    doctorToFormValues,
    doctorsAdminApi,
    formValuesToRequest,
    type DoctorFormErrors,
    type IDoctorFormValues,
} from '@/admin/features/manage-doctors';
import {
    bookingAdminApi,
    DoctorRoomField,
    useDoctorRooms,
    type IDoctorRoom,
    type IDoctorRoomValue,
} from '@/admin/features/manage-booking';
import { getApiErrorMessage, getValidationErrors } from '@/admin/shared/lib';
import { PageHeader } from '@/admin/shared/ui/page-header';
import styles from './DoctorEditPage.module.css';

/** Создание (/doctors/new) и правка (/doctors/:id) врача. */
export const DoctorEditPage: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === 'new';
    const doctorId = Number(id);

    const specialties = useAsyncData('admin-specialties', () => doctorsAdminApi.getSpecialties());
    const doctor = useAsyncData(`admin-doctor:${id}`, () =>
        isNew ? Promise.resolve(null) : doctorsAdminApi.getById(doctorId),
    );

    // Кабинет живёт в Booking API: если он недоступен, карточку всё равно можно править
    const rooms = useAsyncData('admin-doctor-rooms-list', () => bookingAdminApi.getRooms());
    const doctorRooms = useDoctorRooms(`doctor:${id}`);
    const currentRoom: IDoctorRoom | null = isNew ? null : (doctorRooms.byDoctor.get(doctorId) ?? null);
    const [roomEdit, setRoomEdit] = useState<IDoctorRoomValue | null>(null);
    const roomValue: IDoctorRoomValue = roomEdit ?? { roomId: currentRoom ? String(currentRoom.roomId) : '', moveFutureShifts: true };

    const [submitting, setSubmitting] = useState(false);
    const [serverErrors, setServerErrors] = useState<DoctorFormErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);

    const back = (
        <Link to="/doctors" className={styles.back}>
            <Icon name="arrowLeft" size={16} strokeWidth={2.2} />
            Все специалисты
        </Link>
    );

    const handleSubmit = async (values: IDoctorFormValues) => {
        setSubmitting(true);
        setServerErrors({});
        setSubmitError(null);

        try {
            const request = formValuesToRequest(values);
            const saved = isNew ? await doctorsAdminApi.create(request) : await doctorsAdminApi.update(doctorId, request);
            const problems: string[] = [];

            // Кабинет — после карточки (новому специалисту нужен id); ошибка не отменяет сохранённое
            let roomNote = '';
            let roomSaved = true;
            try {
                roomNote = await syncRoom(saved.id);
            } catch (roomError) {
                roomSaved = false;
                problems.push(`кабинет не изменился: ${getApiErrorMessage(roomError)}`);
            }

            // Фото — после карточки: новому врачу его можно поставить, только когда у него есть id
            try {
                if (values.photoFile) {
                    await doctorsAdminApi.uploadPhoto(saved.id, values.photoFile);
                } else if (values.removePhoto && saved.photoUrl) {
                    await doctorsAdminApi.deletePhoto(saved.id);
                }
            } catch (photoError) {
                problems.push(`фото не обновилось: ${getApiErrorMessage(photoError)}`);
            }

            if (problems.length > 0) {
                setSubmitError(`Карточка сохранена, но ${problems.join('; ')}`);
                // Не сохранившийся кабинет остаётся выбранным — можно нажать «Сохранить» ещё раз
                if (roomSaved) {
                    setRoomEdit(null);
                    doctorRooms.retry();
                }
                if (isNew) {
                    // Дальше правим уже созданного врача, а не создаём второго
                    navigate(`/doctors/${saved.id}`, { replace: true });
                } else {
                    doctor.retry();
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }

            navigate('/doctors', {
                state: { message: `${getDoctorFullName(saved)}: ${isNew ? 'специалист добавлен' : 'изменения сохранены'}.${roomNote}` },
            });
        } catch (error) {
            const fieldErrors = getValidationErrors(error);
            setServerErrors(fieldErrors);
            setSubmitError(
                Object.keys(fieldErrors).length > 0 ? 'Проверьте отмеченные поля.' : getApiErrorMessage(error, 'Не удалось сохранить.'),
            );
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setSubmitting(false);
        }
    };

    /** Сохраняет закреплённый кабинет, если его поменяли. Возвращает пояснение для сообщения об успехе. */
    const syncRoom = async (savedId: number): Promise<string> => {
        const target = roomValue.roomId;
        if (target === (currentRoom ? String(currentRoom.roomId) : '')) return '';

        if (!target) {
            await bookingAdminApi.removeDoctorRoom(savedId);
            return ' Кабинет откреплён.';
        }

        const result = await bookingAdminApi.setDoctorRoom(savedId, Number(target), currentRoom !== null && roomValue.moveFutureShifts);
        let note = ` Кабинет — «${result.assignment.roomTitle}».`;
        if (result.movedShifts > 0) note += ` Перенесено смен: ${result.movedShifts}.`;
        if (result.skippedDays.length > 0) {
            const days = result.skippedDays;
            const list = days.length > 5 ? `${days.slice(0, 5).join(', ')} и ещё ${days.length - 5}` : days.join(', ');
            note += ` Остались в прежнем кабинете (новый в это время занят): ${list}.`;
        }
        return note;
    };

    const handleDelete = async () => {
        const existing = doctor.data;
        if (!existing) return;
        const name = getDoctorFullName(existing);
        if (!window.confirm(`Удалить «${name}» навсегда? Карточка и фото удалятся, отменить это нельзя.

Чтобы временно убрать специалиста с сайта, выключите «Показывать на сайте».`)) return;

        setSubmitting(true);
        try {
            await doctorsAdminApi.deletePermanently(existing.id);
            navigate('/doctors', { state: { message: `${name}: карточка удалена.` } });
        } catch (error) {
            setSubmitError(getApiErrorMessage(error, 'Не удалось удалить.'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setSubmitting(false);
        }
    };

    const loadError = doctor.error ?? specialties.error;
    if (loadError) {
        return (
            <>
                <PageHeader title={isNew ? 'Новый специалист' : 'Специалист'} back={back} />
                <div className={styles.state}>
                    <p>{getApiErrorMessage(loadError, 'Не удалось загрузить данные.')}</p>
                    <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => {
                            doctor.retry();
                            specialties.retry();
                        }}
                    >
                        Повторить
                    </button>
                </div>
            </>
        );
    }

    if (doctor.isLoading || specialties.isLoading || !specialties.data) {
        return (
            <>
                <PageHeader title={isNew ? 'Новый специалист' : 'Загружаем…'} back={back} />
                <div className={styles.state}>Загружаем…</div>
            </>
        );
    }

    const existing = doctor.data;
    const initialValues = existing ? doctorToFormValues(existing) : EMPTY_DOCTOR_FORM;

    return (
        <>
            <PageHeader
                title={existing ? getDoctorFullName(existing) : 'Новый специалист'}
                description={existing ? existing.position : 'Заполните карточку — после сохранения специалист сразу появится на сайте.'}
                back={back}
                actions={
                    existing?.isActive && (
                        <a href={`${ENV.SITE_URL}/doctors/${existing.id}`} className="btn btn--ghost btn--sm" target="_blank" rel="noopener noreferrer">
                            Посмотреть на сайте
                            <Icon name="arrowUpRight" size={16} strokeWidth={2.2} />
                        </a>
                    )
                }
            />

            {submitError && (
                <div className={styles.error} role="alert">
                    <Icon name="alert" size={18} strokeWidth={2.2} />
                    {submitError}
                </div>
            )}

            <DoctorForm
                // Новая загрузка карточки — новая форма
                key={existing?.id ?? 'new'}
                initialValues={initialValues}
                specialties={specialties.data}
                isNew={isNew}
                submitting={submitting}
                serverErrors={serverErrors}
                onSubmit={handleSubmit}
                onCancel={() => navigate('/doctors')}
                onDelete={existing ? handleDelete : undefined}
                roomSection={
                    rooms.error || doctorRooms.error ? (
                        <p className={styles.roomState}>Не удалось загрузить кабинеты — сервис записи недоступен. Остальное можно сохранить.</p>
                    ) : !rooms.data || doctorRooms.isLoading ? (
                        <p className={styles.roomState}>Загружаем кабинеты…</p>
                    ) : (
                        <DoctorRoomField rooms={rooms.data} current={currentRoom} value={roomValue} onChange={setRoomEdit} />
                    )
                }
            />
        </>
    );
};
