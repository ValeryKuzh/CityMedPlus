import React, { useState, useEffect, useCallback } from 'react';
import { DoctorCard, doctorApi, type IDoctorSummary } from '@/entities/doctor';
import styles from './DoctorsCatalog.module.css';

const MOCK_DOCTORS : IDoctorSummary[] = [
    {
        id: '1',
        surname: 'Иванов',
        name: 'Иван',
        patronymic: 'Иванович',
        position: 'Врач-терапевт высшей категории',
        photoUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&auto=format&fit=crop&q=80',
    },
    {
        id: '2',
        surname: 'Петрова',
        name: 'Анна',
        patronymic: 'Сергеевна',
        position: 'Кардиолог, кандидат медицинских наук',
        photoUrl: 'https://images.unsplash.com/photo-1594824813550-9753e8436442?w=300&auto=format&fit=crop&q=80',
    },
    {
        id: '3',
        surname: 'Смирнов',
        name: 'Алексей',
        patronymic: 'Павлович',
        position: 'Невролог',
        photoUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&auto=format&fit=crop&q=80',
    },
    {
        id: '4',
        surname: 'Ковалева',
        name: 'Елена',
        patronymic: 'Викторовна',
        position: 'Врач УЗИ-диагностики',
    },
];

interface IDoctorsCatalogProps {
    onSelectDoctor: (id: string) => void;
}

export const DoctorsCatalog: React.FC<IDoctorsCatalogProps> = ({ onSelectDoctor }) => {
    const [doctors, setDoctors] = useState<IDoctorSummary[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const fetchDoctors = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await doctorApi.getDoctors();
            setDoctors(data);
        } catch (err) {
            setError('Не удалось загрузить список врачей');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        //fetchDoctors();
        setDoctors(MOCK_DOCTORS);
        setIsLoading(false);
    }, [fetchDoctors]);

    if (isLoading) {
        return <div className={styles.statusMessage}>Загрузка врачей...</div>;
    }

    if (error) {
        return <div className={styles.errorMessage}>{error}</div>;
    }

    if (doctors.length === 0) {
        return <div className={styles.statusMessage}>Врачи не найдены</div>;
    }

    return (
        <div className={styles.container}>
            {/* Сетка карточек врачей */}
            <div className={styles.grid}>
                {doctors.map((doctor) => (
                    <DoctorCard
                        key={doctor.id}
                        doctor={doctor}
                        onSelect={onSelectDoctor}
                    />
                ))}
            </div>
        </div>
    );
};