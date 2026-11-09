import React from 'react';
import { Link } from 'react-router-dom';
import { useInsurancePage } from '@/entities/info-page';
import { NewsBody } from '@/entities/news';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import styles from './InsurancePage.module.css';

export const InsurancePage: React.FC = () => {
    const page = useInsurancePage();

    return (
        <>
            <PageIntro title={page.title} lead={page.intro} icon={<Icon name={SITE_SECTIONS.insurance.icon} size={30} />} />
            <section className={`container ${styles.content}`}>
                <div className={styles.article}>
                    <NewsBody body={page.body} />

                    {page.insurers.length > 0 && (
                        <>
                            <h2 className={styles.insurersTitle}>Страховые компании</h2>
                            <ul className={styles.insurers} data-testid="insurers">
                                {page.insurers.map((insurer, index) => (
                                    <li key={index} className={styles.insurer}>
                                        <span className={styles.insurerName}>{insurer.name}</span>
                                        {insurer.note && <span className={styles.insurerNote}>{insurer.note}</span>}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}

                    {page.contactNote && (
                        <p className={styles.note}>
                            <Icon name="phone" size={20} />
                            <span>{page.contactNote}</span>
                        </p>
                    )}

                    <div className={styles.actions}>
                        <Link to={ROUTES.appointment} className="btn btn--primary btn--sm">
                            Оставить заявку
                        </Link>
                        <Link to={ROUTES.contacts} className="btn btn--ghost btn--sm">
                            Телефоны
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
};
