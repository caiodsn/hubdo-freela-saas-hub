
import { 
  LayoutDashboard, Users, Calendar, FileText, 
  Briefcase, Files, Package, Wallet, LogOut, ChevronLeft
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
    name: "Calendário", 
    path: "/calendar", 
    icon: Calendar,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Projetos", 
    path: "/projects", 
    icon: Briefcase,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Propostas", 
    path: "/proposals", 
    icon: Files,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Contratos", 
    path: "/contracts", 
    icon: FileText,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Serviços", 
    path: "/services", 
    icon: Package,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Finanças", 
    path: "/finances", 
    icon: Wallet,
    requiredRole: ['subscriber', 'limited_access', 'admin']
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

  const filteredNavItems = navItems.filter(item => {
    if (isAdmin()) return true;
    if (isSubscriber()) return item.requiredRole.includes('subscriber');
    return item.requiredRole.includes('limited_access');
  });
  
  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarRail className="bg-gray-50" />
      <SidebarHeader className="h-20 flex items-center px-6 border-b bg-gray-50">
        <div className="flex items-center gap-2">
          <img 
            src="/logo.svg" 
            alt="Logo" 
            className="h-12 w-12 text-brand-primary group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:h-10" 
          />
        </div>
      </SidebarHeader>
      <SidebarContent className="py-6 bg-gray-50">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredNavItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-4 px-6 py-4 rounded-md transition-colors text-lg ${
                          isActive 
                            ? "bg-brand-primary text-white" 
                            : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        }`
                      }
                    >
                      <item.icon className="h-8 w-8" />
                      <span className="font-medium text-xl">{item.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4 bg-gray-50 flex flex-col items-center">
        <SidebarTrigger className="mb-4 w-full flex items-center justify-center p-3 rounded-md hover:bg-gray-200 transition-colors">
          <ChevronLeft className="h-8 w-8 rotate-180" />
        </SidebarTrigger>
        <SidebarMenuButton 
          className="w-full flex items-center gap-4 px-6 py-4 rounded-md text-red-500 hover:bg-red-50 transition-colors text-lg" 
          onClick={handleLogout} 
          disabled={isLoggingOut}
          tooltip="Sair"
        >
          <LogOut className="h-8 w-8" />
          <span className="font-medium text-xl">{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
