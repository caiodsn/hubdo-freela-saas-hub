import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/contexts/AuthContext';
import { AppSettingsProvider } from '@/contexts/AppSettingsContext';
import { Login } from '@/pages/auth/Login';
import { Register } from '@/pages/auth/Register';
import { Dashboard } from '@/pages/Dashboard';
import { ClientsPage } from '@/pages/ClientsPage';
import { ServicesPage } from '@/pages/ServicesPage';
import { ContractsPage } from '@/pages/ContractsPage';
import { ProposalsPage } from '@/pages/ProposalsPage';
import { EditProposalPage } from '@/pages/proposals/EditProposalPage';
import { ViewProposalPage } from '@/pages/proposals/ViewProposalPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { FinancesPage } from '@/pages/FinancesPage';
import { BusinessDataPage } from '@/pages/BusinessDataPage';
import { AppSettingsPage } from '@/pages/AppSettingsPage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { UsersManagementPage } from '@/pages/users/UsersManagementPage';
import { PlansPage } from '@/pages/admin/PlansPage';
import { ContractTemplatesPage } from '@/pages/admin/ContractTemplatesPage';
import { PublicProposalPage } from '@/pages/proposals/PublicProposalPage';
import { Welcome } from '@/pages/auth/Welcome';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { NotFound } from '@/pages/NotFound';

const queryClient = new QueryClient();

function App() {
  return (
    <div className="App">
      <QueryClientProvider client={queryClient}>
        <AppSettingsProvider>
          <AuthProvider>
            <ThemeProvider>
              <Toaster />
              <BrowserRouter>
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/welcome" element={<Welcome />} />
                  <Route path="/proposta/:token" element={<PublicProposalPage />} />
                  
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
                    <Route path="/finances" element={<FinancesPage />} />
                    <Route path="/business" element={<BusinessDataPage />} />
                    <Route path="/settings" element={<AppSettingsPage />} />
                    
                    {/* Admin routes */}
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<UsersManagementPage />} />
                    <Route path="/admin/plans" element={<PlansPage />} />
                    <Route path="/admin/templates" element={<ContractTemplatesPage />} />
                    
                    {/* Remove all course-related routes */}
                  </Route>
                  
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </ThemeProvider>
          </AuthProvider>
        </AppSettingsProvider>
      </QueryClientProvider>
    </div>
  );
}

export default App;
