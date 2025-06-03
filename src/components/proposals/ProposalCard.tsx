
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, ExternalLink, Trash2 } from "lucide-react";
import { Proposal } from "@/types";
import { formatCurrency } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { EditProposalDialog } from "./EditProposalDialog";

interface ProposalCardProps {
  proposal: Proposal;
}

export function ProposalCard({ proposal }: ProposalCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const getClientName = () => {
    if (!proposal.client) return "Cliente não especificado";
    return proposal.client.type === "business"
      ? proposal.client.trading_name || proposal.client.company_name
      : `${proposal.client.first_name} ${proposal.client.last_name}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "sent":
        return "bg-blue-100 text-blue-800";
      case "viewed":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "draft":
        return "Rascunho";
      case "sent":
        return "Enviada";
      case "viewed":
        return "Visualizada";
      case "accepted":
        return "Aceita";
      case "rejected":
        return "Rejeitada";
      default:
        return status;
    }
  };

  const handleDelete = async () => {
    try {
      // Delete proposal items first
      const { error: itemsError } = await supabase
        .from("proposal_items")
        .delete()
        .eq("proposal_id", proposal.id);

      if (itemsError) throw itemsError;

      // Delete proposal
      const { error: proposalError } = await supabase
        .from("proposals")
        .delete()
        .eq("id", proposal.id);

      if (proposalError) throw proposalError;

      toast({
        title: "Proposta excluída",
        description: "A proposta foi excluída com sucesso.",
      });

      queryClient.invalidateQueries({ queryKey: ["proposals"] });
    } catch (error) {
      console.error("Error deleting proposal:", error);
      toast({
        title: "Erro ao excluir proposta",
        description: "Ocorreu um erro ao excluir a proposta. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleViewProposal = () => {
    const baseUrl = window.location.origin;
    const proposalUrl = `${baseUrl}/p/${proposal.url_token}`;
    window.open(proposalUrl, '_blank');
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-200 border border-gray-200 h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2">
              {proposal.title}
            </CardTitle>
            <p className="text-sm text-gray-600 truncate">
              {getClientName()}
            </p>
          </div>
          <Badge className={`${getStatusColor(proposal.status)} whitespace-nowrap`}>
            {getStatusText(proposal.status)}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="py-0 flex-1">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Valor:</span>
            <span className="font-semibold text-gray-900">
              {formatCurrency(proposal.total_value)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Válida até:</span>
            <span className="text-sm text-gray-700">
              {new Date(proposal.valid_until).toLocaleDateString("pt-BR")}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Itens:</span>
            <span className="text-sm text-gray-700">
              {proposal.items?.length || 0}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-4 mt-auto">
        <div className="flex gap-2 w-full">
          <Button
            variant="outline"
            size="sm"
            onClick={handleViewProposal}
            className="flex-1 text-xs"
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            Ver Landing
          </Button>
          
          <EditProposalDialog proposal={proposal}>
            <Button variant="outline" size="sm" className="flex-1 text-xs">
              <Edit className="h-3 w-3 mr-1" />
              Editar
            </Button>
          </EditProposalDialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="text-xs text-red-600 hover:text-red-700">
                <Trash2 className="h-3 w-3" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                <AlertDialogDescription>
                  Tem certeza que deseja excluir esta proposta? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardFooter>
    </Card>
  );
}
