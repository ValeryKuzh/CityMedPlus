import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { ContactInfo } from '@/shared/types';
import { Header } from '@/widgets/header';
import { Footer } from '@/widgets/footer';
import { DoctorsCatalog } from '@/widgets/doctors-catalog';
import styles from './MainPage.module.css';

const MOCK_CONTACT: ContactInfo = {
    address: 'г. Минск, ул. Примерная, 1',
    phones: ['+375 (29) 000-00-00'],
    email: 'info@citymedplus.by',
    workingHours: 'Пн-Сб: 8:00 - 20:00',
};

export const MainPage: React.FC = () => {
    const navigate = useNavigate();

    const handleAppointment = () => {
        navigate('/doctors');
    };

    const handleSelectDoctor = (id: number) => {
        navigate(`/doctors/${id}`);
    };

    return (
        <div className={styles.pageWrapper}>
            <Header
                phones={MOCK_CONTACT.phones}
                address={MOCK_CONTACT.address}
                onAppointmentClick={handleAppointment}
            />

            <main className={styles.main}>
                {/* Hero-секция (Первый экран) */}
                <section className={styles.heroSection}>
                    <div className={styles.heroContent}>
                        <div className={styles.badge}>Добро пожаловать</div>
                        <h1 className={styles.heroTitle}>
                            Здоровье и забота в каждом дне — <span className={styles.brand}>СитиМедПлюс</span>
                        </h1>
                        <p className={styles.heroSubtitle}>
                            Комплексная диагностика и лечение для всей семьи. Мы создаём тёплую атмосферу,
                            где каждый пациент чувствует внимание и поддержку.
                        </p>

                        <div className={styles.featuresRow}>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>🌱</span> Забота о здоровье
                            </div>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>👨‍⚕️</span> Опытные врачи
                            </div>
                            <div className={styles.featureItem}>
                                <span className={styles.featureIcon}>🔬</span> Современная диагностика
                            </div>
                        </div>

                        <div className={styles.heroActions}>
                            <button className={styles.primaryBtn} onClick={handleAppointment}>
                                Записаться на приём
                            </button>
                            <button className={styles.secondaryBtn} onClick={() => {
                                document.getElementById('specialists')?.scrollIntoView({ behavior: 'smooth' });
                            }}>
                                Наши услуги
                            </button>
                        </div>
                    </div>

                    <div className={styles.heroImageContainer}>
                        <div className={styles.heroGraphic}>
                            <div className={styles.graphicInner}>
                                <span style={{ fontSize: '4rem' }}>🏥</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#2c8c8c', marginTop: '10px' }}>
                  СитиМедПлюс
                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Секция специалистов */}
                <section id="specialists" className={styles.specialistsSection}>
                    <div className={styles.sectionHeader}>
                        <span className={styles.subBadge}>Команда</span>
                        <h2 className={styles.sectionTitle}>Наши специалисты</h2>
                        <p className={styles.sectionDesc}>
                            Кликните на карточку врача, чтобы посмотреть подробную информацию и записаться
                        </p>
                    </div>

                    <DoctorsCatalog onSelectDoctor={handleSelectDoctor} />
                </section>
            </main>

            <Footer contact={MOCK_CONTACT} />
        </div>
    );
};