
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Proposal } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Check, Clock, CreditCard, FileText } from "lucide-react";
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
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md">
          {companyLogo && (
            <div className="flex justify-center mb-8">
              <img src={companyLogo} alt="Logo da empresa" className="h-16 object-contain" />
            </div>
          )}
          
          <Card className="border-0 shadow-lg">
            <CardContent className="pt-6">
              <h1 className="text-2xl font-bold text-center mb-6">Proposta Protegida</h1>
              <p className="text-center text-muted-foreground mb-6">
                Esta proposta está protegida por senha. Por favor, digite a senha fornecida pelo representante da empresa.
              </p>
              
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite a senha"
                  className="w-full p-3 border rounded-md"
                  required
                />
                
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg text-muted-foreground">Carregando proposta...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-0 shadow-lg">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold mb-4">Oops!</h1>
            <p className="text-muted-foreground mb-6">{error}</p>
            <Button onClick={() => navigate("/")}>
              Voltar para a página inicial
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main proposal display
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      {/* Header with company logo */}
      <header className="bg-white shadow-sm py-6">
        <div className="container mx-auto px-4 flex justify-center">
          {companyLogo ? (
            <img src={companyLogo} alt="Logo da empresa" className="h-16 object-contain" />
          ) : (
            <h1 className="text-2xl font-bold">Proposta Comercial</h1>
          )}
        </div>
      </header>

      {/* Hero section - First fold */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
                Proposta Comercial
              </h1>
              <p className="text-xl md:text-2xl mb-8 opacity-90 leading-relaxed">
                Preparamos uma solução personalizada para atender às necessidades específicas do seu negócio.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 mr-3 opacity-75" />
                  <p>Válido até {new Date(proposal?.valid_until || "").toLocaleDateString("pt-BR")}</p>
                </div>
                
                <div className="flex items-center">
                  <FileText className="h-5 w-5 mr-3 opacity-75" />
                  <p>Proposta: {proposal?.title}</p>
                </div>

                {proposal?.client && (
                  <div className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-3 opacity-75" />
                    <p>Cliente: {getClientName()}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="hidden md:block">
              <div className="bg-white/10 p-8 rounded-lg backdrop-blur-sm">
                <h3 className="text-2xl font-bold mb-4">Valor Total</h3>
                <div className="text-4xl font-bold mb-2">
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(proposal?.total_value || 0)}
                </div>
                <p className="opacity-75 mb-4">
                  Forma de pagamento: {proposal?.payment_terms}
                </p>
                {proposal?.status !== "accepted" && proposal?.enable_accept_button && (
                  <Button 
                    onClick={handleAcceptProposal} 
                    disabled={submitting}
                    size="lg"
                    className="w-full bg-white text-indigo-600 hover:bg-white/90"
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
                  <div className="bg-white/20 p-3 rounded text-center">
                    <Check className="h-5 w-5 mx-auto mb-2" />
                    <p className="font-medium">Proposta aceita</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services and pricing - Second fold */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-3xl font-bold mb-10 text-center">Serviços e Valores</h2>
          
          <div className="space-y-6">
            {proposal?.items && proposal.items.length > 0 ? (
              proposal.items.map((item) => (
                <Card key={item.id} className="overflow-hidden border-0 shadow-md">
                  <CardContent className="p-0">
                    <div className="grid grid-cols-1 md:grid-cols-4">
                      <div className="p-6 md:col-span-3">
                        <h3 className="text-xl font-bold mb-2">{item.name}</h3>
                        {item.description && (
                          <p className="text-muted-foreground">{item.description}</p>
                        )}
                      </div>
                      <div className="bg-gray-50 p-6 flex flex-col justify-center items-center border-t md:border-t-0 md:border-l">
                        <p className="text-sm text-muted-foreground mb-1">
                          {item.quantity} {item.quantity > 1 ? "unidades" : "unidade"} x{" "}
                          {new Intl.NumberFormat("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          }).format(item.price)}
                        </p>
                        <p className="text-xl font-bold">
                          {new Intl.NumberFormat("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          }).format(item.total)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Nenhum item adicionado a esta proposta.
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="mt-10 bg-gray-50 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">Resumo</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total de itens:</span>
                <span>{proposal?.items?.length || 0}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg pt-2">
                <span>Valor Total:</span>
                <span>{new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(proposal?.total_value || 0)}</span>
              </div>
            </div>
          </div>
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
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400">
            Esta proposta é válida até {new Date(proposal?.valid_until || "").toLocaleDateString("pt-BR")}
          </p>
        </div>
      </footer>
    </div>
  );
}
