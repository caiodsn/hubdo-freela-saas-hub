
import {
  Home,
  Users,
  Wrench,
  FileText,
  FileSignature,
  FolderOpen,
  Layout,
  DollarSign,
  Settings,
  BookOpen,
  ShoppingCart,
  Building,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SidebarProps {
  className?: string;
}

const UserSidebar = ({ className }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();

  const menuItems = [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: Users, label: "Clientes", href: "/clients" },
    { icon: Wrench, label: "Serviços", href: "/services" },
    { icon: FileText, label: "Propostas", href: "/proposals" },
    { icon: FileSignature, label: "Contratos", href: "/contracts" },
    { icon: FolderOpen, label: "Projetos", href: "/projects" },
    { icon: Layout, label: "Kanban", href: "/kanban" },
    { icon: DollarSign, label: "Financeiro", href: "/finances" },
    { icon: Building, label: "Dados da Empresa", href: "/business" },
    { icon: ShoppingCart, label: "Loja de Cursos", href: "/courses/store" },
    { icon: BookOpen, label: "Meus Cursos", href: "/courses/my-courses" },
    { icon: Settings, label: "Configurações", href: "/settings" },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className={`flex flex-col h-full p-3 w-60 bg-gray-50 border-r ${className}`}>
      <div className="shrink-0 flex items-center py-4">
        <Avatar className="mr-2">
          <AvatarImage src="https://github.com/shadcn.png" />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="  h-8 w-32 lg:w-48 truncate">
              <span className="text-sm line-clamp-1">{user?.name}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>Sair</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="space-y-1">
        {menuItems.map((item) => (
          <Button
            key={item.href}
            variant="ghost"
            className={`w-full justify-start font-normal ${
              location.pathname === item.href ? "bg-gray-200 hover:bg-gray-200" : ""
            }`}
            onClick={() => navigate(item.href)}
          >
            <item.icon className="mr-2 h-4 w-4" />
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default UserSidebar;
