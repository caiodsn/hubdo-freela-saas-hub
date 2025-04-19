
import { BarChart3, Users, FileText, ClipboardList, Banknote, LayoutDashboard, PackageOpen, LogOut, Menu } from "lucide-react";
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
import { NavLink } from "react-router-dom";

const navItems = [
  { 
    name: "Início", 
    path: "/dashboard", 
    icon: LayoutDashboard 
  },
  { 
    name: "Clientes", 
    path: "/clients", 
    icon: Users 
  },
  { 
    name: "Serviços", 
    path: "/services", 
    icon: PackageOpen 
  },
  { 
    name: "Contratos", 
    path: "/contracts", 
    icon: ClipboardList 
  },
  { 
    name: "Propostas", 
    path: "/proposals", 
    icon: FileText 
  },
  { 
    name: "Finanças", 
    path: "/finances", 
    icon: Banknote 
  },
  { 
    name: "Dados de Negócio", 
    path: "/business-data", 
    icon: BarChart3 
  }
];

export function UserSidebar() {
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
              {navItems.map((item) => (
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
        <SidebarMenuButton className="w-full">
          <LogOut className="h-5 w-5" />
          <span>Sair</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
