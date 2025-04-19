
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Proposal } from "@/types";
import { Calendar, Eye, EyeOff, Lock, Unlock, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

interface ProposalCardProps {
  proposal: Proposal;
}

export function ProposalCard({ proposal }: ProposalCardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const getClientName = () => {
    if (!proposal.client) return "Cliente não selecionado";
    return proposal.client.type === "business"
      ? proposal.client.trading_name || proposal.client.company_name
      : `${proposal.client.first_name} ${proposal.client.last_name}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20";
      case "sent":
        return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20";
      case "accepted":
        return "bg-green-500/10 text-green-500 hover:bg-green-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-500 hover:bg-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 hover:bg-gray-500/20";
    }
  };

  const handleEdit = () => {
    navigate(`/proposals/edit/${proposal.id}`);
  };
  
  const handleView = () => {
    navigate(`/proposals/view/${proposal.id}`);
  };
  
  const copyPublicLink = () => {
    const url = `${window.location.origin}/proposta/${proposal.url_token}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link copiado!",
      description: "O link público foi copiado para a área de transferência.",
    });
  };

  return (
    <Card className="relative overflow-hidden group">
      <CardHeader className="space-y-1">
        <div className="flex items-center justify-between">
          <Badge className={getStatusColor(proposal.status)}>
            {proposal.status === "draft" && "Rascunho"}
            {proposal.status === "sent" && "Enviada"}
            {proposal.status === "accepted" && "Aceita"}
            {proposal.status === "rejected" && "Rejeitada"}
          </Badge>
          <div className="flex items-center space-x-2 text-muted-foreground">
            {proposal.is_public ? (
              <Unlock className="h-4 w-4" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {proposal.viewed_by_client ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </div>
        </div>
        <h3 className="font-semibold text-lg line-clamp-1">{proposal.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-1">
          {getClientName()}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Valor Total:</span>
            <span className="font-semibold">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(proposal.total_value)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Validade:</span>
            <div className="flex items-center text-sm">
              <Calendar className="h-4 w-4 mr-1" />
              {new Date(proposal.valid_until).toLocaleDateString("pt-BR")}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        Criada {formatDistanceToNow(new Date(proposal.created_at), { 
          addSuffix: true,
          locale: ptBR 
        })}
      </CardFooter>
      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-background/0 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex items-center space-x-2">
          <Button variant="secondary" size="sm" onClick={handleEdit}>
            Editar
          </Button>
          <Button variant="secondary" size="sm" onClick={handleView}>
            Visualizar
          </Button>
          <Button variant="secondary" size="sm" onClick={copyPublicLink}>
            <ExternalLink className="h-4 w-4 mr-1" />
            Link
          </Button>
        </div>
      </div>
    </Card>
  );
}
