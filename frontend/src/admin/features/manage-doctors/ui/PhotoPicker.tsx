import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DoctorPhoto, type IDoctorSummary } from '@/entities/doctor';
import { Icon } from '@/shared/ui/icon';
import { PHOTO_ACCEPT, validatePhotoFile } from '../model/doctor-form';
import styles from './PhotoPicker.module.css';

interface IPhotoPickerProps {
    /** Данные для инициалов в заглушке */
    doctor: Pick<IDoctorSummary, 'surname' | 'name'>;
    /** Фото, которое сейчас стоит у врача на сайте */
    currentUrl: string;
    file: File | null;
    removed: boolean;
    error?: string;
    onSelect: (file: File) => void;
    onRemove: () => void;
    /** Отменить выбор файла или удаление — вернуть текущее фото */
    onReset: () => void;
}

/**
 * Выбор фото врача: предпросмотр (у нового файла — локально, до загрузки), перетаскивание файла,
 * замена и удаление. Сам файл загружается на сервер при сохранении карточки.
 */
export const PhotoPicker: React.FC<IPhotoPickerProps> = ({ doctor, currentUrl, file, removed, error, onSelect, onRemove, onReset }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    // Локальная ссылка на выбранный файл — освобождаем, когда файл сменился или компонент ушёл
    const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
    useEffect(() => () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    const shownUrl = previewUrl ?? (removed ? null : currentUrl || null);
    const hasPendingChange = Boolean(file) || removed;

    const pick = (picked: File | undefined) => {
        if (!picked) return;
        const problem = validatePhotoFile(picked);
        setLocalError(problem);
        if (!problem) onSelect(picked);
    };

    const status = file ? 'Новое фото — загрузится при сохранении' : removed ? 'Фото будет убрано при сохранении' : null;

    return (
        <div className={styles.picker}>
            <div
                className={`${styles.dropzone} ${dragOver ? styles.dropzoneActive : ''}`}
                onDragOver={(event) => {
                    event.preventDefault();
                    setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setDragOver(false);
                    pick(event.dataTransfer.files[0]);
                }}
            >
                <DoctorPhoto
                    doctor={{ id: 0, position: '', isActive: true, surname: doctor.surname || 'Ф', name: doctor.name || 'И', photoUrl: shownUrl }}
                    className={styles.photo}
                />
                <button type="button" className={styles.overlay} onClick={() => inputRef.current?.click()}>
                    <Icon name="plus" size={22} strokeWidth={2.2} />
                    {shownUrl ? 'Заменить фото' : 'Загрузить фото'}
                    <span className={styles.overlayHint}>или перетащите файл сюда</span>
                </button>
            </div>

            <input
                ref={inputRef}
                id="photoFile"
                type="file"
                accept={PHOTO_ACCEPT}
                className={styles.input}
                onChange={(event) => {
                    pick(event.target.files?.[0]);
                    // Сбрасываем, чтобы повторный выбор того же файла тоже срабатывал
                    event.target.value = '';
                }}
            />

            {status && <p className={styles.status}>{status}</p>}
            {(localError || error) && (
                <p className={styles.error} role="alert">
                    {localError || error}
                </p>
            )}

            <div className={styles.actions}>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => inputRef.current?.click()}>
                    {shownUrl ? 'Заменить' : 'Выбрать файл'}
                </button>
                {shownUrl && !file && (
                    <button type="button" className="btn btn--danger btn--sm" onClick={onRemove}>
                        Убрать
                    </button>
                )}
                {hasPendingChange && (
                    <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => {
                            setLocalError(null);
                            onReset();
                        }}
                    >
                        Отменить
                    </button>
                )}
            </div>

            <p className={styles.hint}>JPEG, PNG или WebP до 5 МБ. Лучше вертикальное фото, лицо в верхней части кадра.</p>
        </div>
    );
};
