
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Users, FileText, CreditCard, Settings, BookOpen } from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";

interface SidebarProps {
  className?: string;
}

const AdminSidebar = ({ className }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/admin/dashboard" },
    { icon: Users, label: "Usuários", href: "/admin/users" },
    { icon: FileText, label: "Templates", href: "/admin/templates" },
    { icon: CreditCard, label: "Planos", href: "/admin/plans" },
    { icon: BookOpen, label: "Cursos", href: "/admin/courses" },
    { icon: Settings, label: "Configurações", href: "/admin/settings" },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className={cn("flex flex-col w-64 border-r bg-gray-50 dark:bg-gray-900 dark:border-gray-800", className)}>
      <div className="flex items-center justify-between h-16 px-4 border-b dark:border-gray-800">
        <span className="font-bold text-lg">Admin Panel</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="outline-none focus:outline-none">
              <Avatar className="w-8 h-8">
                <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex-1 p-4">
        <nav className="grid gap-1">
          {menuItems.map((item) => (
            <Button
              key={item.label}
              variant="ghost"
              className={cn(
                "w-full justify-start font-normal",
                location.pathname === item.href
                  ? "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50"
                  : "text-gray-700 dark:text-gray-400"
              )}
              onClick={() => navigate(item.href)}
            >
              <item.icon className="mr-2 h-4 w-4" />
              {item.label}
            </Button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default AdminSidebar;
