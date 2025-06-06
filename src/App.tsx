import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from './components/theme-provider';
import { AuthProvider } from '@/contexts/AuthContext';
import { AppSettingsProvider } from '@/contexts/AppSettingsContext';
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import Dashboard from '@/pages/Dashboard';
import ClientsPage from '@/pages/clients/ClientsPage';
import ServicesPage from '@/pages/services/ServicesPage';
import ContractsPage from '@/pages/contracts/ContractsPage';
import ProposalsPage from '@/pages/proposals/ProposalsPage';
import EditProposalPage from '@/pages/proposals/EditProposalPage';
import ViewProposalPage from '@/pages/proposals/ViewProposalPage';
import ProjectsPage from '@/pages/projects/ProjectsPage';
import FinancesPage from '@/pages/finances/FinancesPage';
import BusinessDataPage from '@/pages/business/BusinessDataPage';
import AppSettingsPage from '@/pages/admin/AppSettingsPage';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import UsersManagementPage from '@/pages/users/UsersManagementPage';
import PlansPage from '@/pages/admin/PlansPage';
import ContractTemplatesPage from '@/pages/admin/ContractTemplatesPage';
import CoursesPage from '@/pages/admin/CoursesPage';
import CourseDetailPage from '@/pages/admin/CourseDetailPage';
import PublicProposalPage from '@/pages/PublicProposalPage';
import Welcome from '@/pages/auth/Welcome';
import ProtectedRoute from '@/components/ProtectedRoute';
import NotFound from '@/pages/NotFound';
import { ProjectDetailPage } from '@/components/projects/ProjectDetailPage';
import KanbanPage from '@/pages/kanban/KanbanPage';
import CoursesStorePage from '@/pages/courses/CoursesStorePage';
import MyCoursesPage from '@/pages/courses/MyCoursesPage';

const queryClient = new QueryClient();

function App() {
  console.log('App component rendering with routes');
  
  return (
    <div className="App">
      <QueryClientProvider client={queryClient}>
        <AppSettingsProvider>
          <AuthProvider>
            <ThemeProvider>
              <Toaster />
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/welcome" element={<Welcome />} />
                
                {/* Public proposal route - moved higher for better matching */}
                <Route path="/proposta/:token" element={<PublicProposalPage />} />
                <Route path="/proposal/:token" element={<PublicProposalPage />} />
                
                {/* Protected routes */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/clients" element={<ClientsPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/contracts" element={<ContractsPage />} />
                  <Route path="/proposals" element={<ProposalsPage />} />
                  <Route path="/proposals/:id/edit" element={<EditProposalPage />} />
                  <Route path="/proposals/:id" element={<ViewProposalPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:id" element={<ProjectDetailPage />} />
                  <Route path="/kanban" element={<KanbanPage />} />
                  <Route path="/finances" element={<FinancesPage />} />
                  <Route path="/business" element={<BusinessDataPage />} />
                  <Route path="/settings" element={<AppSettingsPage />} />
                  
                  {/* Course routes for users */}
                  <Route path="/courses/store" element={<CoursesStorePage />} />
                  <Route path="/courses/my-courses" element={<MyCoursesPage />} />
                  
                  {/* Admin routes */}
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/users" element={<UsersManagementPage />} />
                  <Route path="/admin/plans" element={<PlansPage />} />
                  <Route path="/admin/templates" element={<ContractTemplatesPage />} />
                  <Route path="/admin/courses" element={<CoursesPage />} />
                  <Route path="/admin/courses/:id" element={<CourseDetailPage />} />
                  <Route path="/admin/settings" element={<AppSettingsPage />} />
                </Route>
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </ThemeProvider>
          </AuthProvider>
        </AppSettingsProvider>
      </QueryClientProvider>
    </div>
  );
}

export default App;
