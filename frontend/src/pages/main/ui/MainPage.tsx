import React from 'react';
import { CLINIC_CONTACT } from '@/shared/config';
import { Hero } from '@/widgets/hero';
import { SectionNav } from '@/widgets/section-nav';
import { Showcase, SHOWCASE_ITEMS } from '@/widgets/showcase';
import { AppointmentCta } from '@/widgets/appointment-cta';

const SECTION_IDS = SHOWCASE_ITEMS.map((item) => item.sectionId);

export const MainPage: React.FC = () => (
    <>
        <Hero />
        <SectionNav sectionIds={SECTION_IDS} />
        <Showcase />
        <AppointmentCta contact={CLINIC_CONTACT} />
    </>
);
