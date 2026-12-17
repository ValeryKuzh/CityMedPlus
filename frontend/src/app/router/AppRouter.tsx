import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES, SITE_SECTIONS } from '@/shared/config';
import { MainPage } from '@/pages/main';
import { DoctorsCatalogPage } from '@/pages/doctors-catalog';
import { DoctorDetailsPage } from '@/pages/doctor-details';
import { AboutPage } from '@/pages/about';
import { InsurancePage } from '@/pages/insurance';
import { ContactsPage } from '@/pages/contacts';
import { DirectionsPage } from '@/pages/directions';
import { AppointmentPage } from '@/pages/appointment';
import { DirectionPage } from '@/pages/direction';
import { PricesPage } from '@/pages/prices';
import { NewsPage } from '@/pages/news';
import { NotFoundPage } from '@/pages/not-found';
import { NewsDetailsPage } from '@/pages/news-details';
import { PrivacyPage } from '@/pages/privacy';
import { MainLayout } from '../layouts/MainLayout';

export const AppRouter: React.FC = () => (
    <Routes>
        <Route element={<MainLayout />}>
            <Route path={ROUTES.home} element={<MainPage />} />
            <Route path={ROUTES.doctors} element={<DoctorsCatalogPage />} />
            <Route path={`${ROUTES.doctors}/:id`} element={<DoctorDetailsPage />} />
            <Route path={ROUTES.appointment} element={<AppointmentPage />} />
            <Route path={ROUTES.directions} element={<DirectionsPage />} />
            <Route path={`${ROUTES.directions}/:slug`} element={<DirectionPage />} />
            <Route path={ROUTES.prices} element={<PricesPage />} />
            <Route path={ROUTES.analyses} element={<Navigate to={SITE_SECTIONS.analyses.path} replace />} />
            <Route path={ROUTES.insurance} element={<InsurancePage />} />
            <Route path={ROUTES.about} element={<AboutPage />} />
            <Route path={ROUTES.news} element={<NewsPage />} />
            <Route path={`${ROUTES.news}/:id`} element={<NewsDetailsPage />} />
            <Route path={ROUTES.contacts} element={<ContactsPage />} />
            <Route path={ROUTES.privacy} element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
        </Route>
    </Routes>
);
