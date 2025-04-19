
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { isAuthenticated } from "@/helpers/auth";
import { useToast } from "@/hooks/use-toast";

export default function Welcome() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("freelancer");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const { toast } = useToast();

  const freelancerServices = [
    { id: "design", label: "Design Gráfico" },
    { id: "dev", label: "Desenvolvimento Web" },
    { id: "marketing", label: "Marketing Digital" },
    { id: "social", label: "Gestão de Redes Sociais" },
    { id: "photo", label: "Fotografia" },
    { id: "video", label: "Produção de Vídeo" },
    { id: "writing", label: "Redação" },
    { id: "consulting", label: "Consultoria" },
  ];

  const agencyServices = [
    { id: "branding", label: "Branding e Identidade Visual" },
    { id: "websites", label: "Sites e Landing Pages" },
    { id: "ads", label: "Gestão de Anúncios" },
    { id: "socialMedia", label: "Gestão de Redes Sociais" },
    { id: "seo", label: "SEO e Marketing de Conteúdo" },
    { id: "design", label: "Design Gráfico" },
    { id: "video", label: "Produção Audiovisual" },
    { id: "events", label: "Marketing de Eventos" },
  ];

  const toggleService = (id: string) => {
    if (selectedServices.includes(id)) {
      setSelectedServices(selectedServices.filter((service) => service !== id));
    } else {
      setSelectedServices([...selectedServices, id]);
    }
  };

  const handleContinue = () => {
    // Verificar se o usuário está autenticado antes de prosseguir
    if (!isAuthenticated()) {
      toast({
        title: "Sessão expirada",
        description: "Por favor, faça login novamente.",
        variant: "destructive"
      });
      navigate("/login");
      return;
    }

    // In a real app, save these selections to user profile
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-brand-primary">Bem-vindo ao HubdoFreela!</h1>
          <p className="mt-2 text-gray-600">Vamos personalizar sua experiência</p>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="text-2xl">Conte-nos mais sobre você</CardTitle>
            <CardDescription>
              Personalize o HubdoFreela de acordo com o seu tipo de negócio e os serviços que você oferece
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="freelancer">Sou Freelancer</TabsTrigger>
                <TabsTrigger value="agency">Sou Agência/Empresa</TabsTrigger>
              </TabsList>
              <TabsContent value="freelancer" className="mt-6">
                <div className="space-y-4">
                  <h3 className="font-medium">Quais serviços você oferece?</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {freelancerServices.map((service) => (
                      <div
                        key={service.id}
                        className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                        onClick={() => toggleService(service.id)}
                      >
                        <Checkbox
                          id={`service-${service.id}`}
                          checked={selectedServices.includes(service.id)}
                          onCheckedChange={() => toggleService(service.id)}
                        />
                        <Label
                          htmlFor={`service-${service.id}`}
                          className="flex-1 cursor-pointer"
                        >
                          {service.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="agency" className="mt-6">
                <div className="space-y-4">
                  <h3 className="font-medium">Quais serviços sua agência oferece?</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {agencyServices.map((service) => (
                      <div
                        key={service.id}
                        className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                        onClick={() => toggleService(service.id)}
                      >
                        <Checkbox
                          id={`service-${service.id}`}
                          checked={selectedServices.includes(service.id)}
                          onCheckedChange={() => toggleService(service.id)}
                        />
                        <Label
                          htmlFor={`service-${service.id}`}
                          className="flex-1 cursor-pointer"
                        >
                          {service.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="pt-6 space-y-4">
              <h3 className="font-medium">Funcionalidades do HubdoFreela</h3>
              <div className="grid gap-3">
                {[
                  "Gerenciamento de clientes e projetos",
                  "Criação de propostas comerciais personalizadas",
                  "Controle financeiro detalhado",
                  "Gestão de contratos",
                  "Relatórios e métricas de desempenho",
                ].map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="rounded-full bg-green-100 p-1">
                      <Check className="h-4 w-4 text-green-600" />
                    </div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 flex justify-end">
              <Button
                onClick={handleContinue}
                className="bg-brand-primary hover:bg-brand-primary/90"
              >
                Continuar para o dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
