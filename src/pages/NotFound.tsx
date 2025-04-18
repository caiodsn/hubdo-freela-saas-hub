
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-6xl font-extrabold text-brand-primary">404</h1>
        <h2 className="text-2xl font-semibold text-gray-800">Página não encontrada</h2>
        <p className="text-gray-600">
          A página que você está procurando não existe ou foi removida.
        </p>
        <div className="flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-3 justify-center">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="flex items-center justify-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <Button
            onClick={() => navigate("/")}
            className="bg-brand-primary hover:bg-brand-primary/90 flex items-center justify-center"
          >
            <Home className="mr-2 h-4 w-4" />
            Ir para a página inicial
          </Button>
        </div>
      </div>
    </div>
  );
}
