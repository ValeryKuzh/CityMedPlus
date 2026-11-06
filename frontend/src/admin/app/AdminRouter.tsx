import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '@/admin/pages/login';
import { DoctorsListPage } from '@/admin/pages/doctors-list';
import { DoctorEditPage } from '@/admin/pages/doctor-edit';
import { CatalogPage } from '@/admin/pages/catalog';
import { DirectionEditPage } from '@/admin/pages/direction-edit';
import { ServiceEditPage } from '@/admin/pages/service-edit';
import { AppointmentsPage } from '@/admin/pages/appointments';
import { SchedulePage } from '@/admin/pages/schedule';
import { RoomsPage } from '@/admin/pages/rooms';
import { WaitlistPage } from '@/admin/pages/waitlist';
import { AdminLayout } from '@/admin/widgets/admin-layout';
import { RequireAuth } from './RequireAuth';

export const AdminRouter: React.FC = () => (
    <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
            element={
                <RequireAuth>
                    <AdminLayout />
                </RequireAuth>
            }
        >
            <Route path="/" element={<Navigate to="/appointments" replace />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
            <Route path="/schedule/rooms" element={<RoomsPage />} />
            <Route path="/waitlist" element={<WaitlistPage />} />
            <Route path="/doctors" element={<DoctorsListPage />} />
            <Route path="/doctors/:id" element={<DoctorEditPage />} />
            <Route path="/services" element={<CatalogPage />} />
            <Route path="/services/directions/:id" element={<DirectionEditPage />} />
            <Route path="/services/items/:id" element={<ServiceEditPage />} />
            <Route path="*" element={<Navigate to="/appointments" replace />} />
        </Route>
    </Routes>
);
