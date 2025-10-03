
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Users, FileText, CreditCard, Settings, BookOpen, LogOut } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
    <div className={cn("flex flex-col w-64 border-r bg-background", className)}>
      <div className="flex flex-col gap-4 h-auto p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Settings className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-sm">Admin Panel</h3>
            <p className="text-xs text-muted-foreground">Gerenciamento</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start gap-2"
          onClick={handleSignOut}
        >
          <LogOut className="w-4 h-4" />
          Sair
        </Button>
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
