import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES, SITE_SECTIONS, type SiteSectionId } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { PageIntro } from '@/shared/ui/page-intro';
import styles from './SectionPlaceholderPage.module.css';

interface ISectionPlaceholderPageProps {
    sectionId: SiteSectionId;
}

/** Временная страница раздела, пока его содержимое не реализовано. */
export const SectionPlaceholderPage: React.FC<ISectionPlaceholderPageProps> = ({ sectionId }) => {
    const section = SITE_SECTIONS[sectionId];
    const others = Object.values(SITE_SECTIONS).filter((item) => item.id !== sectionId);

    return (
        <>
            <PageIntro
                title={section.title}
                lead={section.description}
                icon={<Icon name={section.icon} size={30} />}
            />

            <section className={`container ${styles.body}`}>
                <div className={styles.notice}>
                    <strong>Раздел скоро появится</strong>
                    <p>Мы наполняем эту страницу. А пока можно перейти в другой раздел или вернуться на главную.</p>
                    <Link to={ROUTES.home} className="btn btn--primary btn--sm">
                        На главную
                    </Link>
                </div>

                <ul className={styles.links}>
                    {others.map((item) => (
                        <li key={item.id}>
                            <Link to={item.path} className={styles.link}>
                                <Icon name={item.icon} size={20} />
                                {item.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </>
    );
};
