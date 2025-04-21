
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Copy, ExternalLink } from "lucide-react";
import { Proposal, ProposalItem } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";

export default function ViewProposalPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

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
        data.items = data.items.map((item: any): ProposalItem => ({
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
    if (!proposal?.client) return "Cliente não selecionado";
    return proposal.client.type === "business"
      ? proposal.client.trading_name || proposal.client.company_name
      : `${proposal.client.first_name} ${proposal.client.last_name}`;
  };

  const copyPublicLink = () => {
    if (!proposal) return;
    const url = `${window.location.origin}/proposta/${proposal.url_token}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link copiado!",
      description: "O link público foi copiado para a área de transferência.",
    });
  };

  const openPublicLink = () => {
    if (!proposal) return;
    window.open(`/proposta/${proposal.url_token}`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => navigate("/proposals")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <Skeleton className="h-8 w-40" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-60" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="space-y-6">
        <Button variant="outline" size="sm" onClick={() => navigate("/proposals")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Proposta não encontrada</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getClientName = () => {
    if (!proposal?.client) return "Cliente não selecionado";
    return proposal.client.type === "business"
      ? proposal.client.trading_name || proposal.client.company_name
      : `${proposal.client.first_name} ${proposal.client.last_name}`;
  };

  const copyPublicLink = () => {
    if (!proposal) return;
    const url = `${window.location.origin}/proposta/${proposal.url_token}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link copiado!",
      description: "O link público foi copiado para a área de transferência.",
    });
  };

  const openPublicLink = () => {
    if (!proposal) return;
    window.open(`/proposta/${proposal.url_token}`, "_blank");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => navigate("/proposals")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">{proposal.title}</h1>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={copyPublicLink}>
            <Copy className="h-4 w-4 mr-2" />
            Copiar Link
          </Button>
          <Button variant="outline" size="sm" onClick={openPublicLink}>
            <ExternalLink className="h-4 w-4 mr-2" />
            Abrir Link Público
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhes da Proposta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Cliente</p>
              <p>{getClientName()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Data de Validade</p>
              <p>{new Date(proposal.valid_until).toLocaleDateString("pt-BR")}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Forma de Pagamento</p>
              <p>{proposal.payment_terms}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Valor Total</p>
              <p className="font-semibold">{new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(proposal.total_value)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Link Público</p>
              <div className="flex items-center space-x-2">
                <code className="bg-gray-100 px-2 py-1 rounded text-sm break-all">
                  {`${window.location.origin}/proposta/${proposal.url_token}`}
                </code>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={copyPublicLink}>
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Configuração de Acesso</p>
              <p>
                {proposal.is_public 
                  ? "Acesso público (qualquer pessoa com o link)" 
                  : "Acesso restrito (requer senha)"}
              </p>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-medium text-lg mb-4">Itens da Proposta</h3>
            {proposal.items && proposal.items.length > 0 ? (
              <div className="space-y-4">
                {proposal.items.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">{item.name}</p>
                          {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{item.quantity} x {new Intl.NumberFormat("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          }).format(item.price)}</p>
                          <p className="font-medium">{new Intl.NumberFormat("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          }).format(item.total)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Nenhum item adicionado à proposta</p>
            )}
          </div>

          {proposal.notes && (
            <div className="border-t pt-4">
              <h3 className="font-medium text-lg mb-2">Observações</h3>
              <p className="whitespace-pre-line">{proposal.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
