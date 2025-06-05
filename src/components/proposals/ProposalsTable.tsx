
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Edit, ExternalLink, Trash2, Eye } from "lucide-react";
import { Proposal } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { EditProposalDialog } from "./EditProposalDialog";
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
import { useNavigate } from "react-router-dom";

interface ProposalsTableProps {
  proposals: Proposal[];
}

export function ProposalsTable({ proposals }: ProposalsTableProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const getClientName = (proposal: Proposal) => {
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

  const handleDelete = async (proposalId: string) => {
    try {
      const { error: itemsError } = await supabase
        .from("proposal_items")
        .delete()
        .eq("proposal_id", proposalId);

      if (itemsError) throw itemsError;

      const { error: proposalError } = await supabase
        .from("proposals")
        .delete()
        .eq("id", proposalId);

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

  const handleViewLanding = (proposal: Proposal) => {
    const baseUrl = window.location.origin;
    const proposalUrl = `${baseUrl}/proposta/${proposal.url_token}`;
    console.log('Opening public proposal URL:', proposalUrl);
    window.open(proposalUrl, '_blank');
  };

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Valor</TableHead>
            <TableHead>Válida até</TableHead>
            <TableHead>Criada em</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {proposals.map((proposal) => (
            <TableRow key={proposal.id}>
              <TableCell className="font-medium">{proposal.title}</TableCell>
              <TableCell>{getClientName(proposal)}</TableCell>
              <TableCell>
                <Badge className={getStatusColor(proposal.status)}>
                  {getStatusText(proposal.status)}
                </Badge>
              </TableCell>
              <TableCell>{formatCurrency(proposal.total_value)}</TableCell>
              <TableCell>
                {new Date(proposal.valid_until || "").toLocaleDateString("pt-BR")}
              </TableCell>
              <TableCell>
                {new Date(proposal.created_at).toLocaleDateString("pt-BR")}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/proposals/${proposal.id}`)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewLanding(proposal)}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>

                  <EditProposalDialog proposal={proposal}>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </EditProposalDialog>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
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
                        <AlertDialogAction onClick={() => handleDelete(proposal.id)}>
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
