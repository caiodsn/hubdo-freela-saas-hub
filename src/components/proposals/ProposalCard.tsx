
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Proposal } from "@/types";
import { Calendar, Eye, Lock, Unlock, ExternalLink, Send, Trash, PencilLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface ProposalCardProps {
  proposal: Proposal;
}

export function ProposalCard({ proposal }: ProposalCardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const queryClient = useQueryClient();
  
  const updateStatusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      setIsUpdating(true);
      const { error } = await supabase
        .from("proposals")
        .update({ status: newStatus })
        .eq("id", proposal.id);
      
      if (error) throw error;
      return newStatus;
    },
    onSuccess: (newStatus) => {
      toast({
        title: "Status atualizado",
        description: `A proposta foi ${newStatus === "sent" ? "enviada" : 
                      newStatus === "accepted" ? "aceita" : 
                      newStatus === "rejected" ? "rejeitada" : "atualizada"} com sucesso.`,
      });
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
    },
    onError: (error) => {
      console.error("Error updating proposal status:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status da proposta.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsUpdating(false);
    }
  });

  const deleteProposalMutation = useMutation({
    mutationFn: async () => {
      // Delete proposal items first
      const { error: itemsError } = await supabase
        .from("proposal_items")
        .delete()
        .eq("proposal_id", proposal.id);
      
      if (itemsError) throw itemsError;
      
      // Then delete the proposal
      const { error } = await supabase
        .from("proposals")
        .delete()
        .eq("id", proposal.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Proposta excluída",
        description: "A proposta foi excluída com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      setShowDeleteDialog(false);
    },
    onError: (error) => {
      console.error("Error deleting proposal:", error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a proposta.",
        variant: "destructive",
      });
      setShowDeleteDialog(false);
    }
  });

  const getClientName = () => {
    if (!proposal.client) return "Cliente não selecionado";
    return proposal.client.type === "business"
      ? proposal.client.trading_name || proposal.client.company_name
      : `${proposal.client.first_name} ${proposal.client.last_name}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-yellow-500 text-white";
      case "sent":
        return "bg-blue-500 text-white";
      case "accepted":
        return "bg-green-500 text-white";
      case "rejected":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-500 text-white";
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

  const openPublicLink = () => {
    window.open(`/proposta/${proposal.url_token}`, "_blank");
  };

  return (
    <>
      <Card className="overflow-hidden transition-all hover:shadow-md">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between mb-1">
            <Badge className={`${getStatusColor(proposal.status)}`}>
              {proposal.status === "draft" && "Rascunho"}
              {proposal.status === "sent" && "Enviada"}
              {proposal.status === "accepted" && "Aceita"}
              {proposal.status === "rejected" && "Rejeitada"}
            </Badge>
            <div className="flex items-center space-x-2">
              {proposal.is_public ? (
                <Unlock className="h-4 w-4 text-gray-400" aria-label="Acesso Público" />
              ) : (
                <Lock className="h-4 w-4 text-gray-400" aria-label="Acesso Privado" />
              )}
            </div>
          </div>
          <h3 className="font-semibold text-lg line-clamp-1">{proposal.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {getClientName()}
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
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

            <div className="pt-3 flex flex-wrap gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleEdit}
                className="flex-1"
              >
                <PencilLine className="h-3.5 w-3.5 mr-1" />
                Editar
              </Button>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleView}
                className="flex-1"
              >
                <Eye className="h-3.5 w-3.5 mr-1" />
                Ver
              </Button>
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1"
                  >
                    Status
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-52 p-0">
                  <div className="p-3">
                    <Select 
                      defaultValue={proposal.status} 
                      onValueChange={(value) => updateStatusMutation.mutate(value)}
                      disabled={isUpdating}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecione o status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Rascunho</SelectItem>
                        <SelectItem value="sent">Enviada</SelectItem>
                        <SelectItem value="accepted">Aceita</SelectItem>
                        <SelectItem value="rejected">Rejeitada</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </PopoverContent>
              </Popover>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={openPublicLink}
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>

              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setShowDeleteDialog(true)}
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
              >
                <Trash className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Proposta</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta proposta? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault();
                deleteProposalMutation.mutate();
              }}
              className="bg-red-500 hover:bg-red-600"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
