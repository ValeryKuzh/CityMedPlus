import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/shared/ui/icon';
import { validateCoverFile } from '../lib/validate-cover-file';
import { COVER_ACCEPT } from '../model/news-limits';
import styles from './CoverPicker.module.css';

interface ICoverPickerProps {
    /** Обложка, которая сейчас стоит у статьи */
    currentUrl: string;
    file: File | null;
    removed: boolean;
    error?: string;
    onSelect: (file: File) => void;
    onRemove: () => void;
    /** Отменить выбор файла или удаление: вернуть текущую обложку */
    onReset: () => void;
}

/** Выбор обложки: предпросмотр, перетаскивание, замена и удаление. Файл уходит на сервер при сохранении статьи. */
export const CoverPicker: React.FC<ICoverPickerProps> = ({ currentUrl, file, removed, error, onSelect, onRemove, onReset }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
    useEffect(
        () => () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        },
        [previewUrl],
    );

    const shownUrl = previewUrl ?? (removed ? null : currentUrl || null);

    const pick = (picked: File | undefined) => {
        if (!picked) return;
        const problem = validateCoverFile(picked);
        setLocalError(problem);
        if (!problem) onSelect(picked);
    };

    const status = file ? 'Новая обложка загрузится при сохранении' : removed ? 'Обложка будет убрана при сохранении' : null;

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
                {shownUrl ? (
                    <img src={shownUrl} alt="Обложка новости" className={styles.image} />
                ) : (
                    <button type="button" className={styles.empty} onClick={() => inputRef.current?.click()}>
                        <Icon name="plus" size={22} strokeWidth={2.2} />
                        Загрузить обложку
                        <span className={styles.emptyHint}>или перетащите файл сюда</span>
                    </button>
                )}
            </div>

            <input
                ref={inputRef}
                id="coverFile"
                type="file"
                accept={COVER_ACCEPT}
                className={styles.input}
                aria-label="Файл обложки"
                // Сбрасываем перед выбором, чтобы повторный выбор того же файла тоже срабатывал
                onClick={(event) => {
                    event.currentTarget.value = '';
                }}
                onChange={(event) => pick(event.target.files?.[0])}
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
                {(file || removed) && (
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

            <p className={styles.hint}>JPEG, PNG или WebP до 5 МБ. Лучше горизонтальная картинка.</p>
        </div>
    );
};
