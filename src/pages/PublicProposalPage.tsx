import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Proposal } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Check, Clock, CreditCard, FileText, Star, Shield, Award, Users } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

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
              <div className="text-center mb-8">
                <Shield className="h-12 w-12 mx-auto mb-4 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Proposta Protegida</h1>
                <p className="text-gray-600">
                  Esta proposta está protegida por senha. Digite a senha fornecida para continuar.
                </p>
              </div>
              
              <form onSubmit={handlePasswordSubmit} className="space-y-6">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite a senha"
                  className="w-full p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                
                <Button type="submit" className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Acessar Proposta"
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
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-xl text-gray-700">Carregando proposta...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="pt-8 pb-8 px-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold mb-4 text-gray-900">Oops!</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={() => navigate("/")} className="bg-blue-600 hover:bg-blue-700">
              Voltar para a página inicial
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main proposal display
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header with company logo */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm py-6 sticky top-0 z-10">
        <div className="container mx-auto px-4 flex justify-center">
          {companyLogo ? (
            <img src={companyLogo} alt="Logo da empresa" className="h-16 object-contain" />
          ) : (
            <h1 className="text-2xl font-bold text-gray-900">Proposta Comercial</h1>
          )}
        </div>
      </header>

      {/* Hero section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800"></div>
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <div className="inline-flex items-center bg-white/20 rounded-full px-4 py-2 mb-6">
                <Star className="h-4 w-4 mr-2" />
                <span className="text-sm font-medium">Proposta Personalizada</span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 tracking-tight leading-tight">
                Sua Solução
                <span className="block bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  Ideal
                </span>
              </h1>
              
              <p className="text-xl lg:text-2xl mb-8 opacity-90 leading-relaxed">
                Criamos uma proposta exclusiva pensada especificamente para as necessidades do seu negócio.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                <div className="flex items-center text-white/90">
                  <Award className="h-5 w-5 mr-3 text-yellow-400" />
                  <span>Qualidade Premium</span>
                </div>
                <div className="flex items-center text-white/90">
                  <Users className="h-5 w-5 mr-3 text-green-400" />
                  <span>Suporte Dedicado</span>
                </div>
                <div className="flex items-center text-white/90">
                  <Shield className="h-5 w-5 mr-3 text-blue-400" />
                  <span>Garantia Total</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center text-white/90">
                  <Clock className="h-5 w-5 mr-3" />
                  <span>Válido até {new Date(proposal?.valid_until || "").toLocaleDateString("pt-BR")}</span>
                </div>
                
                <div className="flex items-center text-white/90">
                  <FileText className="h-5 w-5 mr-3" />
                  <span>Proposta: {proposal?.title}</span>
                </div>

                {proposal?.client && (
                  <div className="flex items-center text-white/90">
                    <CreditCard className="h-5 w-5 mr-3" />
                    <span>Cliente: {getClientName()}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="lg:block">
              <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl p-8">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Investimento Total</h3>
                  <div className="text-4xl lg:text-5xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text mb-4">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(proposal?.total_value || 0)}
                  </div>
                  <p className="text-gray-600 mb-6">
                    {proposal?.payment_terms}
                  </p>
                </div>
                
                {proposal?.status !== "accepted" && proposal?.enable_accept_button && (
                  <Button 
                    onClick={handleAcceptProposal} 
                    disabled={submitting}
                    size="lg"
                    className="w-full h-14 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-lg font-semibold shadow-lg"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Processando...
                      </>
                    ) : (
                      <>
                        <Check className="mr-2 h-5 w-5" />
                        Aceitar Proposta
                      </>
                    )}
                  </Button>
                )}
                
                {proposal?.status === "accepted" && (
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg text-center">
                    <Check className="h-6 w-6 mx-auto mb-2 text-green-600" />
                    <p className="font-semibold text-green-800">Proposta Aceita!</p>
                    <p className="text-green-600 text-sm">Entraremos em contato em breve</p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Services and pricing */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">O que está incluído</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Detalhamento completo dos serviços e valores da sua proposta
            </p>
          </div>
          
          <div className="space-y-6">
            {proposal?.items && proposal.items.length > 0 ? (
              proposal.items.map((item, index) => (
                <Card key={item.id} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 lg:grid-cols-4">
                      <div className="lg:col-span-3 p-8">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center">
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
                              {index + 1}
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold text-gray-900 mb-2">{item.name}</h3>
                              <p className="text-gray-600 leading-relaxed">{item.description}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 flex flex-col justify-center items-center border-t lg:border-t-0 lg:border-l">
                        <div className="text-center">
                          <p className="text-sm text-gray-500 mb-2">
                            {item.quantity} {item.quantity > 1 ? "unidades" : "unidade"}
                          </p>
                          <p className="text-lg text-gray-700 mb-2">
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            }).format(item.price)} cada
                          </p>
                          <p className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            }).format(item.total)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-12 text-gray-600">
                Nenhum item adicionado a esta proposta.
              </div>
            )}
          </div>

          {/* Summary */}
          <Card className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 border-0 shadow-lg">
            <CardContent className="p-8">
              <h3 className="text-2xl font-semibold mb-6 text-center text-gray-900">Resumo do Investimento</h3>
              
              <div className="space-y-4 max-w-md mx-auto">
                <div className="flex justify-between text-lg">
                  <span className="text-gray-700">Total de itens:</span>
                  <span className="font-semibold">{proposal?.items?.length || 0}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-2xl pt-2">
                  <span className="text-gray-900">Valor Total:</span>
                  <span className="text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(proposal?.total_value || 0)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Payment Terms */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold mb-10 text-center">Formas de Pagamento</h2>
          
          <Card className="border-0 shadow-md overflow-hidden">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Forma de Pagamento</h3>
                  <p>{proposal?.payment_terms}</p>
                </div>
                
                {proposal?.installment_period && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Período de Parcelamento</h3>
                    <p>{proposal?.installment_period}</p>
                  </div>
                )}
                
                {proposal?.interest_rate && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Taxa de Juros</h3>
                    <p>{proposal?.interest_rate}% ao mês</p>
                  </div>
                )}
              </div>
              
              {proposal?.fifty_fifty && (
                <div className="mt-6 pt-6 border-t">
                  <p className="font-medium">
                    Esta proposta pode ser paga em duas vezes de {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format((proposal?.total_value || 0) / 2)}, sendo 50% no início e 50% na entrega.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Notes section */}
      {proposal?.notes && (
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-3xl font-bold mb-10 text-center">Observações</h2>
            
            <Card className="border-0 shadow-md">
              <CardContent className="p-8">
                <div className="prose max-w-none">
                  <p className="whitespace-pre-line">{proposal.notes}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* CTA Section (mobile display and bottom CTA) */}
      <section className="py-16 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-6">Pronto para avançar?</h2>
          <p className="text-xl mb-8 max-w-xl mx-auto">
            Aceite nossa proposta e inicie uma parceria de sucesso para o seu negócio.
          </p>
          
          {proposal?.status !== "accepted" && proposal?.enable_accept_button && (
            <Button 
              onClick={handleAcceptProposal} 
              disabled={submitting}
              size="lg"
              className="bg-white text-indigo-600 hover:bg-white/90"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Aceitar Proposta
                </>
              )}
            </Button>
          )}
          {proposal?.status === "accepted" && (
            <div className="bg-white/20 p-4 rounded max-w-sm mx-auto">
              <Check className="h-6 w-6 mx-auto mb-2" />
              <p className="font-medium">Proposta aceita! Entraremos em contato em breve.</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400 mb-4">
            Esta proposta é válida até {new Date(proposal?.valid_until || "").toLocaleDateString("pt-BR")}
          </p>
          <p className="text-sm text-gray-500">
            Proposta gerada automaticamente • Todos os direitos reservados
          </p>
        </div>
      </footer>
    </div>
  );
}
