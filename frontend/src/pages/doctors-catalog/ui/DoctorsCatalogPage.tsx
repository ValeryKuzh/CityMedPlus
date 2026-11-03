import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DoctorsCatalog } from "@/widgets/doctors-catalog";
import styles from './DoctorsCatalogPage.module.css';

export const DoctorsCatalogPage: React.FC = () => {
    const navigate = useNavigate();

    const handleSelectDoctor = (id: number) => {
        navigate(`/doctors/${id}`);
    };

    return (
        <main className={styles.page}>
            <h1 className={styles.title}>
                Каталог врачей
            </h1>

            <DoctorsCatalog onSelectDoctor={handleSelectDoctor} />
        </main>
    );
};