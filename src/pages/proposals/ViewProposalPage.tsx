
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, Calendar, CreditCard, Sparkles, Shield, Award } from "lucide-react";
import { Proposal } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";
import { useState } from "react";

export default function ViewProposalPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [accepting, setAccepting] = useState(false);

  const { data: proposal, isLoading } = useQuery({
    queryKey: ["proposal", id],
    queryFn: async () => {
      console.log("Fetching proposal with ID:", id);
      const { data, error } = await supabase
        .from("proposals")
        .select(`
          *,
          client:clients(id, first_name, last_name, company_name, trading_name, type),
          items:proposal_items(*)
        `)
        .eq("id", id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching proposal:", error);
        throw error;
      }
      
      if (!data) {
        console.error("No proposal found with ID:", id);
        throw new Error("Proposta não encontrada");
      }
      
      console.log("Proposal data:", data);
      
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
  });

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

  if (!proposal) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="py-12 text-center">
            <p className="text-gray-500 mb-4">Proposta não encontrada</p>
            <Button variant="outline" onClick={() => navigate("/proposals")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate("/proposals")}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5"></div>
        <div className="relative max-w-4xl mx-auto px-6 py-16 text-center">
          <div className="inline-flex items-center bg-blue-50 text-blue-700 rounded-full px-4 py-2 mb-8">
            <Sparkles className="h-4 w-4 mr-2" />
            <span className="text-sm font-medium">Proposta Exclusiva</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Olá {getClientName()}!
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-4 max-w-2xl mx-auto">
            Aqui está a sua proposta personalizada
          </p>
          
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 mb-12">
            {proposal.title}
          </h2>

          {/* Urgency Indicators */}
          <div className="flex flex-wrap justify-center gap-6 mb-12">
            <div className="flex items-center bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100">
              <Calendar className="h-5 w-5 mr-3 text-orange-500" />
              <div className="text-left">
                <p className="text-sm text-gray-500">Válido até</p>
                <p className="font-semibold text-gray-900">
                  {new Date(proposal.valid_until || "").toLocaleDateString("pt-BR")}
                </p>
              </div>
            </div>
            
            <div className="flex items-center bg-white rounded-2xl px-6 py-4 shadow-sm border border-gray-100">
              <CreditCard className="h-5 w-5 mr-3 text-green-500" />
              <div className="text-left">
                <p className="text-sm text-gray-500">Pagamento</p>
                <p className="font-semibold text-gray-900">{proposal.payment_terms}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              O que está incluído
            </h2>
            <p className="text-xl text-gray-600">
              Todos os serviços necessários para o seu sucesso
            </p>
          </div>
          
          <div className="space-y-6">
            {proposal.items && proposal.items.length > 0 ? (
              proposal.items.map((item, index) => (
                <Card key={item.id} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-white to-gray-50/50">
                  <CardContent className="p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
                      <div className="lg:col-span-3">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                            <Award className="h-6 w-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">{item.name}</h3>
                            {item.description && (
                              <p className="text-gray-600 text-lg leading-relaxed mb-4">{item.description}</p>
                            )}
                            <div className="flex items-center text-sm text-gray-500">
                              <Check className="h-4 w-4 mr-2 text-green-500" />
                              <span>{item.quantity} {item.quantity > 1 ? "unidades" : "unidade"} incluída(s)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="lg:col-span-1 text-center lg:text-right">
                        <div className="space-y-2">
                          <p className="text-lg text-gray-500 line-through">
                            {formatCurrency(getAnchoredPrice(item.total))}
                          </p>
                          <p className="text-2xl md:text-3xl font-bold text-blue-600">
                            {formatCurrency(item.total)}
                          </p>
                          <p className="text-sm text-gray-500">valor final</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Award className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">Nenhum serviço especificado nesta proposta.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50/30">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-12">
            Investimento
          </h2>
          
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl border border-gray-100 max-w-2xl mx-auto">
            <div className="mb-8">
              <p className="text-lg text-gray-500 mb-2">
                De <span className="line-through">{formatCurrency(getAnchoredPrice(proposal.total_value))}</span>
              </p>
              <div className="space-y-4">
                <div className="p-6 bg-blue-50 rounded-2xl">
                  <p className="text-lg text-blue-800 mb-2">Parcelado em</p>
                  <p className="text-3xl md:text-4xl font-bold text-blue-600">
                    12x de {formatCurrency(calculateInstallmentValue())}
                  </p>
                  <p className="text-blue-600 mt-1">sem juros</p>
                </div>
                
                <div className="text-gray-500 font-medium">ou</div>
                
                <div className="p-6 bg-green-50 rounded-2xl">
                  <p className="text-lg text-green-800 mb-2">À vista</p>
                  <p className="text-3xl md:text-4xl font-bold text-green-600">
                    {formatCurrency(proposal.total_value)}
                  </p>
                  <p className="text-green-600 mt-1">valor total</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Terms Section */}
      {proposal.notes && (
        <section className="py-16 bg-white">
          <div className="max-w-4xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Termos e Condições</h2>
            </div>
            
            <Card className="border-0 shadow-lg bg-gradient-to-r from-gray-50 to-white">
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
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-700 text-white relative overflow-hidden">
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
              className="bg-white text-blue-700 hover:bg-gray-100 font-bold py-6 px-12 text-xl rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-200"
            >
              {accepting ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-700 mr-3"></div>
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

      {/* Footer */}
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
