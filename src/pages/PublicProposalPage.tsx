import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Shield, Award } from "lucide-react";
import { Proposal } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import { useState } from "react";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PublicProposalPage() {
  const { token } = useParams();
  const { toast } = useToast();
  const [accepting, setAccepting] = useState(false);
  const { settings } = useAppSettings();

  console.log('PublicProposalPage - token from URL:', token);
  console.log('PublicProposalPage - current URL:', window.location.href);

  const { data: proposal, isLoading, error } = useQuery({
    queryKey: ["public-proposal", token],
    queryFn: async () => {
      console.log("Fetching public proposal with token:", token);
      
      if (!token) {
        console.error("No token provided");
        throw new Error("Token não fornecido");
      }

      const { data, error } = await supabase
        .from("proposals")
        .select(`
          *,
          client:clients(id, first_name, last_name, company_name, trading_name, type),
          items:proposal_items(*)
        `)
        .eq("url_token", token)
        .maybeSingle();

      if (error) {
        console.error("Error fetching proposal:", error);
        throw error;
      }
      
      if (!data) {
        console.error("No proposal found with token:", token);
        throw new Error("Proposta não encontrada");
      }
      
      console.log("Proposal data found:", data);
      
      // Transform the data to match our ProposalItem interface
      if (data.items && Array.isArray(data.items)) {
        data.items = data.items.map((item: any) => ({
          id: item.id,
          proposal_id: item.proposal_id,
          name: item.name || "",
          description: item.description || "",
          quantity: item.quantity,
          unit_price: item.price || 0,
          price: item.price || 0,
          total_price: item.total || 0,
          total: item.total || 0,
          created_at: item.created_at,
          updated_at: item.updated_at,
          service_id: item.service_id
        }));
      }
      
      return data as Proposal;
    },
    enabled: !!token, // Only run query if token exists
  });

  console.log('Query state:', { isLoading, error, proposal });

  const getClientName = () => {
    if (!proposal?.client) return "Cliente";
    return proposal.client.type === "business"
      ? proposal.client.trading_name || proposal.client.company_name
      : `${proposal.client.first_name} ${proposal.client.last_name}`;
  };

  const calculateInstallmentValue = () => {
    if (!proposal?.total_value) return 0;
    return proposal.total_value / 12;
  };

  const getAnchoredPrice = (price: number) => {
    return price * 1.5; // Markup 1.5x para ancoragem
  };

  const handleAcceptProposal = async () => {
    if (!proposal) return;
    
    setAccepting(true);
    try {
      const { error } = await supabase
        .from("proposals")
        .update({ status: "accepted" })
        .eq("id", proposal.id);

      if (error) throw error;

      toast({
        title: "Proposta aceita!",
        description: "Agradecemos pela sua confiança. Entraremos em contato em breve.",
      });
      
      // Reload the page to show updated status
      window.location.reload();
    } catch (error) {
      console.error("Error accepting proposal:", error);
      toast({
        title: "Erro",
        description: "Não foi possível aceitar a proposta. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setAccepting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Skeleton className="h-12 w-80 mx-auto" />
          <Skeleton className="h-6 w-60 mx-auto" />
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-96 mx-auto" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    console.error("Query error:", error);
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="py-12 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Erro ao carregar proposta</h2>
            <p className="text-gray-500 mb-4">
              {error instanceof Error ? error.message : "Erro desconhecido"}
            </p>
            <p className="text-sm text-gray-400 mb-4">Token: {token}</p>
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline"
            >
              Tentar novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="py-12 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Proposta não encontrada</h2>
            <p className="text-gray-500 mb-4">
              A proposta que você está procurando não existe ou foi removida.
            </p>
            <p className="text-sm text-gray-400">Token: {token}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const landingColor = proposal.custom_attributes?.landing_color || "#4767ED";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Header with Logo and Navigation */}
      <header className="bg-white/95 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-4">
              {settings.logo_url ? (
                <img 
                  src={settings.logo_url} 
                  alt="Logo" 
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <div 
                  className="h-10 w-32 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: landingColor }}
                >
                  <span className="text-white font-bold text-sm">{settings.login_title}</span>
                </div>
              )}
            </div>

            {/* Anchor Navigation Menu */}
            <nav className="hidden md:flex items-center space-x-8">
              <a 
                href="#proposta" 
                className="text-gray-600 transition-colors font-medium hover:text-blue-600"
                style={{ color: `${landingColor}80` }}
              >
                Proposta
              </a>
              <a 
                href="#servicos" 
                className="text-gray-600 transition-colors font-medium hover:text-blue-600"
                style={{ color: `${landingColor}80` }}
              >
                Serviços
              </a>
              <a 
                href="#investimento" 
                className="text-gray-600 transition-colors font-medium hover:text-blue-600"
                style={{ color: `${landingColor}80` }}
              >
                Investimento
              </a>
              <a 
                href="#termos" 
                className="text-gray-600 transition-colors font-medium hover:text-blue-600"
                style={{ color: `${landingColor}80` }}
              >
                Termos
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="proposta" className="relative overflow-hidden py-20">
        <div 
          className="absolute inset-0 opacity-5"
          style={{ backgroundColor: landingColor }}
        ></div>
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div 
            className="inline-flex items-center rounded-full px-4 py-2 mb-8"
            style={{ 
              backgroundColor: `${landingColor}20`, 
              color: landingColor 
            }}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            <span className="text-sm font-medium">Proposta Exclusiva</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Olá {getClientName()}!
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto">
            Aqui está a sua proposta personalizada
          </p>
        </div>
      </section>

      {/* Services Section with Table */}
      <section id="servicos" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              O que está incluído
            </h2>
            <p className="text-xl text-gray-600">
              Todos os serviços necessários para o seu sucesso
            </p>
          </div>
          
          {proposal.items && proposal.items.length > 0 ? (
            <Card className="overflow-hidden border-0 shadow-xl">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow 
                      style={{ 
                        background: `linear-gradient(to right, ${landingColor}20, ${landingColor}10)` 
                      }}
                    >
                      <TableHead className="font-bold text-gray-900 text-lg">Serviço</TableHead>
                      <TableHead className="font-bold text-gray-900 text-lg text-center">Quantidade</TableHead>
                      <TableHead className="font-bold text-gray-900 text-lg text-center">Valor Original</TableHead>
                      <TableHead className="font-bold text-gray-900 text-lg text-center">Valor Final</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {proposal.items.map((item, index) => (
                      <TableRow key={item.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                        <TableCell className="py-6">
                          <div className="space-y-2">
                            <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                            {item.description && (
                              <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center py-6">
                          <span className="text-lg font-medium text-gray-700">{item.quantity}</span>
                        </TableCell>
                        <TableCell className="text-center py-6">
                          <p className="text-lg text-gray-500 line-through">
                            {formatCurrency(getAnchoredPrice(item.total))}
                          </p>
                        </TableCell>
                        <TableCell className="text-center py-6">
                          <p className="text-2xl font-bold text-green-600">
                            {formatCurrency(item.total)}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Award className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-xl">Nenhum serviço especificado nesta proposta.</p>
            </div>
          )}
        </div>
      </section>

      {/* Investment Summary Section - Single Column */}
      <section 
        id="investimento" 
        className="py-20"
        style={{ 
          background: `linear-gradient(to bottom right, ${landingColor}10, ${landingColor}05)` 
        }}
      >
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Resumo do Investimento
            </h2>
            <p className="text-lg text-gray-600">
              Condições especiais para você
            </p>
          </div>
          
          <div className="max-w-2xl mx-auto">
            {/* Single Card with both options */}
            <Card 
              className="relative overflow-hidden text-white border-0 shadow-2xl transform hover:scale-105 transition-all duration-300"
              style={{ 
                background: `linear-gradient(135deg, ${landingColor} 0%, ${landingColor}cc 100%)` 
              }}
            >
              <div className="absolute top-4 right-4">
                <div className="bg-white/20 backdrop-blur-md rounded-full px-3 py-1">
                  <span className="text-xs font-bold">RECOMENDADO</span>
                </div>
              </div>
              <CardContent className="p-8">
                <div className="text-center space-y-6">
                  <div>
                    <p className="text-white/80 text-lg mb-2">De</p>
                    <p className="text-2xl line-through text-white/70 mb-4">
                      {formatCurrency(getAnchoredPrice(proposal.total_value))}
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <p className="text-white/90 text-xl">Por apenas 12x de</p>
                    <div className="flex flex-col items-center">
                      <p className="text-4xl md:text-5xl font-bold leading-tight">
                        {formatCurrency(calculateInstallmentValue())}
                      </p>
                    </div>
                    <p className="text-white/80 text-lg">sem juros</p>
                  </div>
                  
                  {/* À vista option - rectangle inside the card */}
                  <div className="mt-8 p-6 rounded-xl border-2 border-white/30 bg-white/10 backdrop-blur-sm">
                    <p className="text-white/90 text-lg mb-3">À vista por</p>
                    <p className="text-3xl md:text-4xl font-bold mb-2 text-white">
                      {formatCurrency(proposal.total_value)}
                    </p>
                    <p className="text-white/80">pagamento único</p>
                  </div>
                  
                  <div className="pt-4 border-t border-white/20">
                    <p className="text-sm text-white/70">
                      Total: {formatCurrency(proposal.total_value)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Payment Information */}
      {proposal.custom_attributes?.payment_notes && (
        <section className="py-16 bg-white">
          <div className="max-w-4xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Informações de Pagamento</h2>
            </div>
            
            <Card 
              className="border-0 shadow-lg" 
              style={{ 
                background: `linear-gradient(to right, ${landingColor}05, white)` 
              }}
            >
              <CardContent className="p-8">
                <div className="prose prose-lg max-w-none text-gray-700">
                  <p className="whitespace-pre-line leading-relaxed">{proposal.custom_attributes.payment_notes}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Terms Section */}
      {proposal.notes && (
        <section id="termos" className="py-16 bg-gray-50">
          <div className="max-w-4xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Termos e Condições</h2>
            </div>
            
            <Card className="border-0 shadow-lg bg-white">
              <CardContent className="p-8">
                <div className="prose prose-lg max-w-none text-gray-700">
                  <p className="whitespace-pre-line leading-relaxed">{proposal.notes}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section 
        className="py-20 text-white relative overflow-hidden"
        style={{ 
          background: `linear-gradient(135deg, ${landingColor} 0%, ${landingColor}dd 100%)` 
        }}
      >
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Pronto para começar?</h2>
            <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto opacity-90">
              Aceite nossa proposta e dê o primeiro passo rumo ao sucesso
            </p>
          </div>
          
          {proposal.status !== "accepted" && proposal.enable_accept_button && (
            <Button 
              onClick={handleAcceptProposal} 
              disabled={accepting}
              size="lg"
              className="bg-white hover:bg-gray-100 font-bold py-6 px-12 text-xl rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-200"
              style={{ color: landingColor }}
            >
              {accepting ? (
                <>
                  <div 
                    className="animate-spin rounded-full h-6 w-6 border-b-2 mr-3"
                    style={{ borderColor: landingColor }}
                  ></div>
                  Processando...
                </>
              ) : (
                <>
                  <Check className="mr-3 h-6 w-6" />
                  Aceitar Proposta
                </>
              )}
            </Button>
          )}
          
          {proposal.status === "accepted" && (
            <div className="bg-green-500/20 backdrop-blur-md border-2 border-green-300 p-8 rounded-3xl max-w-lg mx-auto">
              <Check className="h-12 w-12 mx-auto mb-4 text-green-300" />
              <p className="font-bold text-2xl mb-2">Proposta Aceita!</p>
              <p className="text-green-200">Entraremos em contato em breve para iniciar o seu projeto.</p>
            </div>
          )}
          
          <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm opacity-80">
            <div className="flex items-center">
              <Shield className="h-4 w-4 mr-2" />
              <span>100% Seguro</span>
            </div>
            <div className="flex items-center">
              <Award className="h-4 w-4 mr-2" />
              <span>Garantia de Qualidade</span>
            </div>
            <div className="flex items-center">
              <Sparkles className="h-4 w-4 mr-2" />
              <span>Resultados Comprovados</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer with Validity */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-gray-400 text-lg">
            Esta proposta é válida até {new Date(proposal.valid_until || "").toLocaleDateString("pt-BR")}
          </p>
          <p className="text-gray-500 mt-2 text-sm">
            Proposta gerada automaticamente • Todos os direitos reservados
          </p>
        </div>
      </footer>
    </div>
  );
}
