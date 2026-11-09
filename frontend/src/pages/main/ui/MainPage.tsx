import React from 'react';
import { useClinic } from '@/entities/clinic';
import { SITE_SECTIONS } from '@/shared/config';
import { Hero } from '@/widgets/hero';
import { LatestNews } from '@/widgets/latest-news';
import { SectionNav, type SectionNavItem } from '@/widgets/section-nav';
import { Showcase, SHOWCASE_ITEMS } from '@/widgets/showcase';
import { SocialPromo } from '@/widgets/social-promo';
import { ClinicContacts } from '@/widgets/clinic-contacts';

// Порядок пунктов повторяет порядок секций на странице
const NAV_ITEMS: SectionNavItem[] = [
    ...SHOWCASE_ITEMS.map(({ sectionId }) => SITE_SECTIONS[sectionId]),
    { id: 'socials', title: 'Соцсети', icon: 'chat' },
    SITE_SECTIONS.contacts,
];

export const MainPage: React.FC = () => {
    const clinic = useClinic();

    return (
        <>
            <Hero />
            <SectionNav items={NAV_ITEMS} />
            <Showcase />
            <LatestNews />
            <SocialPromo socials={clinic.socials} />
            <ClinicContacts clinic={clinic} compact withHeading />
        </>
    );
};
