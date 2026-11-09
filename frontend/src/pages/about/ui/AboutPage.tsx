import React from 'react';
import { Link } from 'react-router-dom';
import { useAboutPage } from '@/entities/info-page';
import { NewsBody } from '@/entities/news';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import styles from './AboutPage.module.css';

export const AboutPage: React.FC = () => {
    const page = useAboutPage();

    return (
        <>
            <PageIntro title={page.title} lead={page.intro} icon={<Icon name={SITE_SECTIONS.about.icon} size={30} />} />
            <section className={`container ${styles.content}`}>
                <div className={styles.article}>
                    <NewsBody body={page.body} />
                    <div className={styles.actions}>
                        <Link to={ROUTES.appointment} className="btn btn--primary btn--sm">
                            Записаться на приём
                        </Link>
                        <Link to={ROUTES.contacts} className="btn btn--ghost btn--sm">
                            Контакты
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
};
