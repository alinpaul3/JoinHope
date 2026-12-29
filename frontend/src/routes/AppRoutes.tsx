import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { VolunteerLayout } from '../layouts/VolunteerLayout';
import { AdminApplicationsPage } from '../pages/admin/AdminApplicationsPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminMatchingPage } from '../pages/admin/AdminMatchingPage';
import { AdminProjectDetailsPage } from '../pages/admin/AdminProjectDetailsPage';
import { AdminProjectsPage } from '../pages/admin/AdminProjectsPage';
import { AdminTeamsPage } from '../pages/admin/AdminTeamsPage';
import { AdminVolunteersPage } from '../pages/admin/AdminVolunteersPage';
import { CreateProjectPage } from '../pages/admin/CreateProjectPage';
import { EditProjectPage } from '../pages/admin/EditProjectPage';
import { ForgotPasswordPage } from '../pages/public/ForgotPasswordPage';
import { LandingPage } from '../pages/public/LandingPage';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { UnauthorizedPage } from '../pages/public/UnauthorizedPage';
import { EditVolunteerProfilePage } from '../pages/volunteer/EditVolunteerProfilePage';
import { MyApplicationsPage } from '../pages/volunteer/MyApplicationsPage';
import { OpportunitiesPage } from '../pages/volunteer/OpportunitiesPage';
import { OpportunityDetailsPage } from '../pages/volunteer/OpportunityDetailsPage';
import { RecommendedOpportunitiesPage } from '../pages/volunteer/RecommendedOpportunitiesPage';
import { VolunteerDashboardPage } from '../pages/volunteer/VolunteerDashboardPage';
import { VolunteerProfilePage } from '../pages/volunteer/VolunteerProfilePage';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
      </Route>

      {/* Protected volunteer routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={['VOLUNTEER']} />}>
          <Route path="/volunteer" element={<VolunteerLayout />}>
            <Route index element={<Navigate to="/volunteer/dashboard" replace />} />
            <Route path="dashboard" element={<VolunteerDashboardPage />} />
            <Route path="recommendations" element={<RecommendedOpportunitiesPage />} />
            <Route path="opportunities" element={<OpportunitiesPage />} />
            <Route path="opportunities/:id" element={<OpportunityDetailsPage />} />
            <Route path="applications" element={<MyApplicationsPage />} />
            <Route path="profile" element={<VolunteerProfilePage />} />
            <Route path="profile/edit" element={<EditVolunteerProfilePage />} />
          </Route>
        </Route>

        {/* Protected administrator routes */}
        <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="applications" element={<AdminApplicationsPage />} />
            <Route path="matching" element={<AdminMatchingPage />} />
            <Route path="teams" element={<AdminTeamsPage />} />
            <Route path="volunteers" element={<AdminVolunteersPage />} />
            <Route path="projects" element={<AdminProjectsPage />} />
            <Route path="projects/new" element={<CreateProjectPage />} />
            <Route path="projects/:id" element={<AdminProjectDetailsPage />} />
            <Route path="projects/:id/edit" element={<EditProjectPage />} />
          </Route>
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
