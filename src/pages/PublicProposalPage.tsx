
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Proposal } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Check, Clock, CreditCard, FileText, Star, Shield, Zap } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { formatCurrency } from "@/lib/utils";

export default function PublicProposalPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [needsPassword, setNeedsPassword] = useState(false);
  const [companyLogo, setCompanyLogo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch the proposal data using the URL token
  useEffect(() => {
    const fetchProposal = async () => {
      setLoading(true);
      try {
        console.log("Fetching proposal with token:", token);
        if (!token) {
          setError("Token de proposta inválido.");
          setLoading(false);
          return;
        }

        // First, let's check if the proposal exists
        const { data, error } = await supabase
          .from("proposals")
          .select("id, url_token")
          .eq("url_token", token)
          .maybeSingle();

        if (error) {
          console.error("Error checking proposal:", error);
          setError("Erro ao verificar a proposta. Por favor, tente novamente mais tarde.");
          setLoading(false);
          return;
        }

        if (!data) {
          console.error("No proposal found with token:", token);
          setError("Proposta não encontrada ou não está mais disponível.");
          setLoading(false);
          return;
        }

        console.log("Found proposal ID:", data.id);

        // Now fetch the full proposal with all related data
        const { data: fullProposal, error: fullError } = await supabase
          .from("proposals")
          .select(`
            *,
            client:clients(id, first_name, last_name, company_name, trading_name, type),
            items:proposal_items(*)
          `)
          .eq("url_token", token)
          .maybeSingle();

        if (fullError) {
          console.error("Error fetching full proposal:", fullError);
          setError("Erro ao buscar os detalhes da proposta.");
          setLoading(false);
          return;
        }

        if (!fullProposal) {
          console.error("No full proposal data found");
          setError("Não foi possível carregar os detalhes da proposta.");
          setLoading(false);
          return;
        }

        console.log("Fetched full proposal:", fullProposal);

        // Check if the proposal requires a password
        if (fullProposal.requires_password && !fullProposal.viewed_by_client) {
          setNeedsPassword(true);
        } else {
          setProposal(fullProposal as unknown as Proposal);
          
          // Update the proposal as viewed if not already viewed
          if (!fullProposal.viewed_by_client) {
            await supabase
              .from("proposals")
              .update({ viewed_by_client: true, viewed_at: new Date().toISOString() })
              .eq("id", fullProposal.id);
          }
        }

        // Fetch company logo from business profile
        if (fullProposal && fullProposal.user_id) {
          const { data: businessData } = await supabase
            .from("business_profiles")
            .select("logo_url")
            .eq("user_id", fullProposal.user_id)
            .maybeSingle();

          if (businessData?.logo_url) {
            setCompanyLogo(businessData.logo_url);
          }
        }
      } catch (error) {
        console.error("Error in fetchProposal:", error);
        setError("Ocorreu um erro ao carregar a proposta.");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchProposal();
    }
  }, [token]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const { data, error } = await supabase
        .from("proposals")
        .select(`
          *,
          client:clients(id, first_name, last_name, company_name, trading_name, type),
          items:proposal_items(*)
        `)
        .eq("url_token", token)
        .eq("access_password", password)
        .maybeSingle();

      if (error || !data) {
        toast({
          title: "Senha incorreta",
          description: "Por favor, verifique a senha e tente novamente.",
          variant: "destructive",
        });
        return;
      }

      setProposal(data as unknown as Proposal);
      setNeedsPassword(false);
      
      // Update the proposal as viewed
      await supabase
        .from("proposals")
        .update({ viewed_by_client: true, viewed_at: new Date().toISOString() })
        .eq("id", data.id);
        
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível verificar a senha. Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptProposal = async () => {
    if (!proposal) return;
    
    setSubmitting(true);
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
      
      // Update local state
      setProposal({
        ...proposal,
        status: "accepted"
      });
    } catch (error) {
      console.error("Error accepting proposal:", error);
      toast({
        title: "Erro",
        description: "Não foi possível aceitar a proposta. Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getClientName = () => {
    if (!proposal?.client) return "";
    return proposal.client.type === "business"
      ? proposal.client.trading_name || proposal.client.company_name
      : `${proposal.client.first_name} ${proposal.client.last_name}`;
  };

  const calculateInstallmentValue = () => {
    if (!proposal?.total_value) return 0;
    return proposal.total_value / 12; // Assuming 12 installments for the pricing trigger
  };

  const getOriginalPrice = () => {
    if (!proposal?.total_value) return 0;
    return proposal.total_value * 1.3; // 30% increase for "from" price
  };

  // Password form
  if (needsPassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md">
          {companyLogo && (
            <div className="flex justify-center mb-8">
              <img src={companyLogo} alt="Logo da empresa" className="h-20 object-contain" />
            </div>
          )}
          
          <Card className="border-0 shadow-2xl backdrop-blur-sm bg-white/90">
            <CardContent className="pt-8 pb-8 px-8">
              <div className="text-center mb-6">
                <Shield className="h-16 w-16 mx-auto mb-4 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Proposta Protegida</h1>
                <p className="text-gray-600">
                  Esta proposta está protegida por senha. Digite a senha fornecida para acessar.
                </p>
              </div>
              
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite a senha"
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                    required
                  />
                </div>
                
                <Button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    <>
                      <Shield className="mr-2 h-5 w-5" />
                      Acessar Proposta
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-6 text-blue-600" />
          <p className="text-xl text-gray-600">Carregando sua proposta personalizada...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-0 shadow-2xl backdrop-blur-sm bg-white/90">
          <CardContent className="pt-8 pb-8 px-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText className="h-8 w-8 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Oops!</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={() => navigate("/")} className="bg-blue-600 hover:bg-blue-700">
              Voltar ao início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main proposal display - Landing Page
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6 flex justify-center">
          {companyLogo ? (
            <img src={companyLogo} alt="Logo da empresa" className="h-12 md:h-16 object-contain" />
          ) : (
            <h1 className="text-2xl font-bold text-gray-900">Proposta Comercial</h1>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
              <Star className="h-4 w-4 mr-2 text-yellow-300" />
              <span className="text-sm font-medium">Proposta Exclusiva</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {proposal?.title}
            </h1>
            
            <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-2xl mx-auto leading-relaxed">
              Uma solução personalizada criada especialmente para {getClientName() || "você"}
            </p>

            {/* Urgency indicators */}
            <div className="flex flex-wrap justify-center gap-6 mb-8">
              <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3">
                <Clock className="h-5 w-5 mr-3 text-yellow-300" />
                <div className="text-left">
                  <p className="text-sm opacity-80">Válido até</p>
                  <p className="font-semibold">{new Date(proposal?.valid_until || "").toLocaleDateString("pt-BR")}</p>
                </div>
              </div>
              
              <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-lg px-4 py-3">
                <CreditCard className="h-5 w-5 mr-3 text-green-300" />
                <div className="text-left">
                  <p className="text-sm opacity-80">Pagamento</p>
                  <p className="font-semibold">{proposal?.payment_terms}</p>
                </div>
              </div>
            </div>

            {/* Price Section with triggers */}
            <div className="bg-white/20 backdrop-blur-md rounded-2xl p-8 max-w-md mx-auto">
              <div className="text-center">
                <p className="text-lg mb-2 opacity-90">De <span className="line-through">{formatCurrency(getOriginalPrice())}</span></p>
                <div className="mb-4">
                  <p className="text-3xl md:text-4xl font-bold mb-2">
                    {formatCurrency(proposal?.total_value || 0)}
                  </p>
                  <p className="text-lg opacity-90">à vista</p>
                </div>
                
                <div className="border-t border-white/30 pt-4">
                  <p className="text-lg mb-1">ou apenas</p>
                  <p className="text-2xl md:text-3xl font-bold">
                    12x de {formatCurrency(calculateInstallmentValue())}
                  </p>
                  <p className="text-sm opacity-80 mt-1">sem juros no cartão</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              O que está incluído
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Todos os serviços necessários para o sucesso do seu projeto
            </p>
          </div>
          
          <div className="grid gap-8 md:gap-12">
            {proposal?.items && proposal.items.length > 0 ? (
              proposal.items.map((item, index) => (
                <Card key={item.id} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 lg:grid-cols-5 items-center">
                      <div className="lg:col-span-4 p-8">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                            <Zap className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-2xl font-bold text-gray-900 mb-3">{item.name}</h3>
                            {item.description && (
                              <p className="text-gray-600 text-lg leading-relaxed">{item.description}</p>
                            )}
                            <div className="mt-4 flex items-center text-sm text-gray-500">
                              <Check className="h-4 w-4 mr-2 text-green-500" />
                              <span>{item.quantity} {item.quantity > 1 ? "unidades" : "unidade"} incluída(s)</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="lg:col-span-1 bg-gradient-to-br from-blue-50 to-purple-50 p-8 h-full flex flex-col justify-center items-center border-t lg:border-t-0 lg:border-l">
                        <div className="text-center">
                          <p className="text-sm text-gray-500 mb-1">Valor unitário</p>
                          <p className="text-lg font-semibold text-gray-700 mb-3">
                            {formatCurrency(item.price)}
                          </p>
                          <div className="w-full h-px bg-gray-300 mb-3"></div>
                          <p className="text-sm text-gray-500 mb-1">Total</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {formatCurrency(item.total)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">Nenhum serviço especificado nesta proposta.</p>
              </div>
            )}
          </div>

          {/* Summary Card */}
          <Card className="mt-16 border-0 shadow-2xl bg-gradient-to-r from-gray-50 to-blue-50">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Resumo do Investimento</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total de serviços:</span>
                      <span className="font-semibold">{proposal?.items?.length || 0}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center text-lg">
                      <span className="font-semibold text-gray-900">Investimento Total:</span>
                      <span className="text-2xl font-bold text-blue-600">
                        {formatCurrency(proposal?.total_value || 0)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Formas de Pagamento</h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-green-50 rounded-lg">
                        <p className="font-semibold text-green-800">À Vista</p>
                        <p className="text-2xl font-bold text-green-600">{formatCurrency(proposal?.total_value || 0)}</p>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <p className="font-semibold text-blue-800">Parcelado</p>
                        <p className="text-xl font-bold text-blue-600">12x de {formatCurrency(calculateInstallmentValue())}</p>
                        <p className="text-sm text-blue-600">sem juros</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Notes section */}
      {proposal?.notes && (
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Informações Importantes</h2>
            </div>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <div className="prose prose-lg max-w-none">
                  <p className="whitespace-pre-line text-gray-700 leading-relaxed">{proposal.notes}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative container mx-auto px-4 max-w-4xl text-center">
          <div className="mb-8">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Pronto para começar?</h2>
            <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto opacity-90">
              Aceite nossa proposta agora e dê o primeiro passo rumo ao sucesso do seu projeto.
            </p>
          </div>
          
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-8 max-w-md mx-auto mb-8">
            <div className="flex items-center justify-center mb-4">
              <Clock className="h-6 w-6 mr-2 text-yellow-300" />
              <span className="font-semibold">Oferta válida até {new Date(proposal?.valid_until || "").toLocaleDateString("pt-BR")}</span>
            </div>
          </div>
          
          {proposal?.status !== "accepted" && proposal?.enable_accept_button && (
            <Button 
              onClick={handleAcceptProposal} 
              disabled={submitting}
              size="lg"
              className="bg-white text-blue-700 hover:bg-gray-100 font-bold py-6 px-12 text-xl rounded-xl shadow-2xl transform hover:scale-105 transition-all duration-200"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <Check className="mr-3 h-6 w-6" />
                  Aceitar Proposta Agora
                </>
              )}
            </Button>
          )}
          
          {proposal?.status === "accepted" && (
            <div className="bg-green-500/20 backdrop-blur-md border-2 border-green-300 p-6 rounded-2xl max-w-sm mx-auto">
              <Check className="h-8 w-8 mx-auto mb-3 text-green-300" />
              <p className="font-bold text-lg">Proposta Aceita!</p>
              <p className="text-green-200 mt-2">Entraremos em contato em breve para dar início ao seu projeto.</p>
            </div>
          )}
          
          <div className="mt-8 flex flex-wrap justify-center gap-8 text-sm opacity-80">
            <div className="flex items-center">
              <Shield className="h-4 w-4 mr-2" />
              <span>100% Seguro</span>
            </div>
            <div className="flex items-center">
              <Star className="h-4 w-4 mr-2" />
              <span>Garantia de Qualidade</span>
            </div>
            <div className="flex items-center">
              <Zap className="h-4 w-4 mr-2" />
              <span>Resultados Comprovados</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400 text-lg">
            Esta proposta é válida até {new Date(proposal?.valid_until || "").toLocaleDateString("pt-BR")}
          </p>
          <p className="text-gray-500 mt-2 text-sm">
            Proposta gerada automaticamente • Todos os direitos reservados
          </p>
        </div>
      </footer>
    </div>
  );
}
