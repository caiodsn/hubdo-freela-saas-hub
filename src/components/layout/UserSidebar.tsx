
import { BarChart3, Users, FileText, ClipboardList, Banknote, LayoutDashboard, PackageOpen, LogOut, Menu, UserCog } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarTrigger,
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavLink, useNavigate } from "react-router-dom";
import { isSubscriber, isAdmin, logout } from "@/helpers/auth";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const navItems = [
  { 
    name: "Início", 
    path: "/dashboard", 
    icon: LayoutDashboard, 
    requiredRole: ['subscriber', 'limited_access', 'admin_staff', 'admin']
  },
  { 
    name: "Clientes", 
    path: "/clients", 
    icon: Users, 
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Serviços", 
    path: "/services", 
    icon: PackageOpen, 
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Contratos", 
    path: "/contracts", 
    icon: ClipboardList, 
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Propostas", 
    path: "/proposals", 
    icon: FileText, 
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Finanças", 
    path: "/finances", 
    icon: Banknote, 
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Dados de Negócio", 
    path: "/business-data", 
    icon: BarChart3, 
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Usuários", 
    path: "/users", 
    icon: UserCog,
    requiredRole: ['subscriber', 'admin']
  }
];

export function UserSidebar() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      toast({
        title: "Erro ao sair",
        description: "Não foi possível fazer logout. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Determine which nav items to show based on user roles
  const filteredNavItems = navItems.filter(item => {
    // If user has admin role, show all items
    if (isAdmin()) return true;
    
    // If user has subscriber role, show items for subscribers
    if (isSubscriber()) return item.requiredRole.includes('subscriber');
    
    // For limited_access users, show items for limited_access
    // (in a real app, we'd check specific permissions from the database here)
    return item.requiredRole.includes('limited_access');
  });
  
  return (
    <Sidebar collapsible="icon">
      <SidebarRail />
      <SidebarHeader className="h-16 flex items-center px-6 border-b">
        <h2 className="text-lg font-bold text-brand-primary">HubdoFreela</h2>
        <SidebarTrigger className="ml-auto md:hidden">
          <Menu className="h-5 w-5" />
        </SidebarTrigger>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredNavItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-2 ${isActive ? "bg-brand-primary text-white" : ""}`
                      }
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <SidebarMenuButton className="w-full" onClick={handleLogout} disabled={isLoggingOut} tooltip="Sair">
          <LogOut className="h-5 w-5" />
          <span>{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
