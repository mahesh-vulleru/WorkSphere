import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AdminLayout } from './layouts/AdminLayout';
import { ClientLayout } from './layouts/ClientLayout';
import { FreelancerLayout } from './layouts/FreelancerLayout';
import { SupportLayout } from './layouts/SupportLayout';
import { LandingPage } from './pages/LandingPage';
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { AdminJobsPage } from './pages/admin/AdminJobsPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Admin Module */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="jobs" element={<AdminJobsPage />} />
            </Route>
          </Route>

          {/* Client Module */}
          <Route element={<ProtectedRoute allowedRoles={['Client']} />}>
            <Route path="/client" element={<ClientLayout />}>
              <Route
                index
                element={
                  <ModulePlaceholderPage
                    title="Client Dashboard"
                    owner="Client Module Owner"
                    description="Shared layout and navigation are ready. Implement client job posting, proposals, and project management features here."
                  />
                }
              />
              <Route
                path="*"
                element={
                  <ModulePlaceholderPage
                    title="Client Feature"
                    owner="Client Module Owner"
                    description="Placeholder route for upcoming client workspace features."
                  />
                }
              />
            </Route>
          </Route>

          {/* Freelancer Module */}
          <Route element={<ProtectedRoute allowedRoles={['Freelancer']} />}>
            <Route path="/freelancer" element={<FreelancerLayout />}>
              <Route
                index
                element={
                  <ModulePlaceholderPage
                    title="Freelancer Dashboard"
                    owner="Freelancer Module Owner"
                    description="Shared layout and navigation are ready. Implement job discovery, proposals, contracts, and earnings here."
                  />
                }
              />
              <Route
                path="*"
                element={
                  <ModulePlaceholderPage
                    title="Freelancer Feature"
                    owner="Freelancer Module Owner"
                    description="Placeholder route for upcoming freelancer workspace features."
                  />
                }
              />
            </Route>
          </Route>

          {/* Support Module */}
          <Route element={<ProtectedRoute allowedRoles={['Support']} />}>
            <Route path="/support" element={<SupportLayout />}>
              <Route
                index
                element={
                  <ModulePlaceholderPage
                    title="Support Dashboard"
                    owner="Support Module Owner"
                    description="Shared layout and navigation are ready. Implement ticket queues, dispute resolution, and trust & safety workflows here."
                  />
                }
              />
              <Route
                path="*"
                element={
                  <ModulePlaceholderPage
                    title="Support Feature"
                    owner="Support Module Owner"
                    description="Placeholder route for upcoming support workspace features."
                  />
                }
              />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
