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
    <Sidebar collapsible="icon" className="border-r w-[280px] group-data-[collapsible=icon]:w-[70px]">
      <SidebarRail className="bg-[#f7f7ff]" />
      <SidebarContent className="py-8 bg-[#f7f7ff]">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredNavItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-6 px-8 py-5 rounded-md transition-colors text-lg group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-4 ${
                          isActive 
                            ? "bg-brand-primary text-white" 
                            : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        }`
                      }
                    >
                      <item.icon className="h-9 w-9" />
                      <span className="font-medium text-xl">{item.name}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-6 bg-[#f7f7ff] flex flex-col gap-4">
        <SidebarMenuButton 
          className="w-full flex items-center gap-4 px-6 py-4 rounded-md hover:bg-gray-200 transition-colors group-data-[collapsible=icon]:justify-center" 
          tooltip="Colapsar"
        >
          <ChevronLeft className="h-9 w-9" />
          <span className="font-medium text-xl">Colapsar</span>
        </SidebarMenuButton>
        <SidebarMenuButton 
          className="w-full flex items-center gap-4 px-6 py-4 rounded-md text-red-500 hover:bg-red-50 transition-colors group-data-[collapsible=icon]:justify-center" 
          onClick={handleLogout} 
          disabled={isLoggingOut}
          tooltip="Sair"
        >
          <LogOut className="h-9 w-9" />
          <span className="font-medium text-xl">{isLoggingOut ? 'Saindo...' : 'Sair'}</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
