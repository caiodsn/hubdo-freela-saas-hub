import { 
  LayoutDashboard, Users, ClipboardList, Calendar, Clock,
  FileText, Book, Briefcase, Files, Package, Wallet,
  LogOut, Menu 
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
    name: "Horas", 
    path: "/hours", 
    icon: Clock,
    requiredRole: ['subscriber', 'limited_access', 'admin']
  },
  { 
    name: "Portfólio", 
    path: "/portfolio", 
    icon: Book,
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
      <SidebarRail className="bg-white" />
      <SidebarHeader className="h-16 flex items-center px-4 border-b bg-white">
        <div className="flex items-center gap-2">
          <img 
            src="/logo.svg" 
            alt="Logo" 
            className="h-8 w-8 text-brand-primary group-data-[collapsible=icon]:w-6 group-data-[collapsible=icon]:h-6" 
          />
          <span className="text-xl font-semibold text-brand-primary group-data-[collapsible=icon]:hidden">
            HubdoFreela
          </span>
        </div>
        <SidebarTrigger className="ml-auto">
          <Menu className="h-5 w-5" />
        </SidebarTrigger>
      </SidebarHeader>
      <SidebarContent className="py-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredNavItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-3 rounded-md transition-colors ${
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
          className="w-full flex items-center gap-3 px-3 py-3 rounded-md text-red-500 hover:bg-red-50 transition-colors" 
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
