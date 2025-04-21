
import React, { useState } from "react";
import {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  BarChart,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  Building2,
  Wallet,
  Boxes,
  File,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const Sidebar = ({ collapsed, setCollapsed }: SidebarProps) => {
  const location = useLocation();

  const menuItems = [
    {
      path: "/admin",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      path: "/admin/clients",
      label: "Clientes",
      icon: Users,
    },
    {
      path: "/admin/proposals",
      label: "Propostas",
      icon: FileText,
    },
    {
      path: "/admin/contracts",
      label: "Contratos",
      icon: File,
    },
    {
      path: "/admin/projects",
      label: "Projetos",
      icon: Building2,
    },
    {
      path: "/admin/finances",
      label: "Finanças",
      icon: Wallet,
    },
    {
      path: "/admin/services",
      label: "Serviços",
      icon: Boxes,
    },
    {
      path: "/admin/calendar",
      label: "Calendário",
      icon: Calendar,
    },
    {
      path: "/admin/reports",
      label: "Relatórios",
      icon: BarChart,
    },
    {
      path: "/admin/settings",
      label: "Configurações",
      icon: Settings,
    },
  ];

  return (
    <div
      className={cn(
        "flex flex-col h-screen bg-gray-100 border-r transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center justify-between p-4">
        <span className={cn("text-2xl font-bold", collapsed ? "hidden" : "")}>
          Admin Panel
        </span>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-md hover:bg-gray-200"
        >
          {collapsed ? <ChevronsRight /> : <ChevronsLeft />}
        </button>
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={cn(
                  "flex items-center space-x-2 p-2 rounded-md hover:bg-gray-200",
                  location.pathname === item.path
                    ? "bg-gray-200 font-medium"
                    : "text-gray-600"
                )}
              >
                {React.createElement(item.icon, {
                  className: "h-5 w-5",
                })}
                <span className={collapsed ? "hidden" : ""}>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
