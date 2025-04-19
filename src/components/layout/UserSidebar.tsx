
import { 
  BarChart3, Users, FileText, ClipboardList, Banknote, 
  LayoutDashboard, PackageOpen, LogOut, Menu, UserCog 
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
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
    if (isAdmin()) return true;
    if (isSubscriber()) return item.requiredRole.includes('subscriber');
    return item.requiredRole.includes('limited_access');
  });
  
  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarRail />
      <SidebarHeader className="h-14 flex items-center px-4 border-b bg-sidebar">
        <h2 className="text-lg font-semibold text-brand-primary">HubdoFreela</h2>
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
                        `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                          isActive 
                            ? "bg-brand-primary text-white" 
                            : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        }`
                      }
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="font-medium">{item.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <SidebarMenuButton 
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-red-500 hover:bg-red-50 transition-colors" 
          onClick={handleLogout} 
          disabled={isLoggingOut}
          tooltip="Sair"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
