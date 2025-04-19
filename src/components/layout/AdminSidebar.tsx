
import { Users, Settings, BarChart3, CreditCard, LogOut } from "lucide-react";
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
} from "@/components/ui/sidebar";
import { NavLink } from "react-router-dom";

const navItems = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: BarChart3,
  },
  {
    name: "Usuários",
    path: "/admin/users",
    icon: Users,
  },
  {
    name: "Planos",
    path: "/admin/plans",
    icon: CreditCard,
  },
  {
    name: "Configurações",
    path: "/admin/settings",
    icon: Settings,
  },
];

export function AdminSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="h-16 flex items-center px-6 border-b bg-gray-900 text-white">
        <h2 className="text-lg font-bold">Admin Panel</h2>
        <SidebarTrigger className="ml-auto md:hidden" />
      </SidebarHeader>
      <SidebarContent className="bg-gray-900 text-gray-300 h-full">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild tooltip={item.name}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-2 ${isActive ? "bg-gray-800 text-white" : "hover:bg-gray-800"}`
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
      <SidebarFooter className="border-t border-gray-800 p-4 bg-gray-900 text-gray-300">
        <SidebarMenuButton className="w-full hover:bg-gray-800">
          <LogOut className="h-5 w-5" />
          <span>Sair</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </Sidebar>
  );
}
