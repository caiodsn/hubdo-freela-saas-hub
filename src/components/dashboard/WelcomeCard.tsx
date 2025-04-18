
import { Card, CardContent } from "@/components/ui/card";

interface WelcomeProps {
  userName: string;
}

export const WelcomeCard = ({ userName }: WelcomeProps) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";
    return "Boa noite";
  };

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardContent className="pt-6">
        <h2 className="text-2xl font-bold mb-2">
          {getGreeting()}, vamos trabalhar?
        </h2>
        <p className="text-gray-600">
          Organize seu trabalho, acompanhe seus projetos e gerencie seus clientes com facilidade.
        </p>
      </CardContent>
    </Card>
  );
};
