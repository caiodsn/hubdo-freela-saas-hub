
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Welcome from "./pages/auth/Welcome";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ClientsPage from "./pages/clients/ClientsPage";
import ServicesPage from "./pages/services/ServicesPage";
import NotFound from "./pages/NotFound";
import ContractsPage from "./pages/contracts/ContractsPage";
import UsersManagementPage from "./pages/users/UsersManagementPage";
import { isAuthenticated } from "./helpers/auth";
import { useEffect } from "react";

const queryClient = new QueryClient();

// Protected route component to handle authentication
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  
  if (!isAuthenticated()) {
    // Redirect to login page but preserve the intended destination
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  
  return <>{children}</>;
};

const App = () => {
  // Verificar o token no localStorage ao iniciar a aplicação
  useEffect(() => {
    const checkAuth = () => {
      // Se não estiver autenticado e não estiver em uma rota pública, redirecionar para login
      if (!isAuthenticated() && 
          !window.location.pathname.includes('/login') && 
          !window.location.pathname.includes('/register')) {
        window.location.href = "/login";
      }
    };
    
    checkAuth();
    
    // Adicionar ouvinte para evento de storage para lidar com logout em outras abas
    window.addEventListener("storage", (e) => {
      if (e.key === "hubdofreela_token" && !e.newValue) {
        checkAuth();
      }
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Auth Routes */}
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/welcome" 
              element={
                <ProtectedRoute>
                  <Welcome />
                </ProtectedRoute>
              } 
            />
            
            {/* App Routes - Protected with MainLayout */}
            <Route path="/" element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/contracts" element={<ContractsPage />} />
              <Route path="/proposals" element={<Dashboard />} />
              <Route path="/finances" element={<Dashboard />} />
              <Route path="/business-data" element={<Dashboard />} />
              <Route path="/users" element={<UsersManagementPage />} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            {/* Catch-all Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
