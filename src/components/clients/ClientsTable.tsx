
import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Edit, Trash, Play, Pause } from "lucide-react";
import { ClientEditDialog } from "./ClientEditDialog";
import { ClientDeleteDialog } from "./ClientDeleteDialog";
import { ClientStatusDialog } from "./ClientStatusDialog";
import { Client } from "@/types/clients";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ClientsTableProps {
  clients: Client[];
  onRefresh: () => void;
}

export const ClientsTable: React.FC<ClientsTableProps> = ({ 
  clients,
  onRefresh
}) => {
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [deleteClient, setDeleteClient] = useState<Client | null>(null);
  const [statusClient, setStatusClient] = useState<Client | null>(null);
  const { toast } = useToast();

  const handleEditClose = () => {
    setEditClient(null);
  };

  const handleDeleteClose = () => {
    setDeleteClient(null);
  };

  const handleStatusClose = () => {
    setStatusClient(null);
  };

  const handleStatusChange = async (client: Client, newStatus: string) => {
    try {
      await supabase
        .from('clients')
        .update({ status: newStatus })
        .eq('id', client.id);
      
      toast({
        title: "Status atualizado",
        description: `O status do cliente foi alterado para ${newStatus === 'active' ? 'Ativo' : 'Pausado'}`,
      });
      
      onRefresh();
      setStatusClient(null);
    } catch (error) {
      console.error("Error updating client status:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status do cliente",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      {clients.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-3 bg-muted/20 rounded-lg">
          <p className="text-lg font-medium text-muted-foreground">Nenhum cliente encontrado</p>
          <p className="text-sm text-muted-foreground">Adicione um novo cliente utilizando o botão acima</p>
        </div>
      ) : (
        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-medium">Nome</TableHead>
                <TableHead className="font-medium">Email</TableHead>
                <TableHead className="font-medium">Tipo</TableHead>
                <TableHead className="font-medium">Status</TableHead>
                <TableHead className="text-right font-medium">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id} className="hover:bg-muted/30">
                  <TableCell className="font-medium">
                    {client.type === 'individual' 
                      ? `${client.first_name} ${client.last_name || ''}` 
                      : client.trading_name}
                  </TableCell>
                  <TableCell>{client.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-normal">
                      {client.type === 'individual' ? 'Pessoa Física' : 'Pessoa Jurídica'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={client.status === 'active' ? "secondary" : "outline"} className={`font-normal ${client.status === 'active' ? 'bg-green-100 text-green-800' : ''}`}>
                      {client.status === 'active' ? 'Ativo' : 'Pausado'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Abrir menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setEditClient(client)} className="cursor-pointer">
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusClient(client)} className="cursor-pointer">
                          {client.status === 'active' ? (
                            <>
                              <Pause className="mr-2 h-4 w-4" />
                              Pausar
                            </>
                          ) : (
                            <>
                              <Play className="mr-2 h-4 w-4" />
                              Ativar
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => setDeleteClient(client)}
                          className="text-red-600 focus:text-red-600 cursor-pointer"
                        >
                          <Trash className="mr-2 h-4 w-4" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {editClient && (
        <ClientEditDialog
          client={editClient}
          open={!!editClient}
          onClose={handleEditClose}
          onSuccess={() => {
            onRefresh();
            handleEditClose();
            toast({
              title: "Cliente atualizado",
              description: "O cliente foi atualizado com sucesso",
              duration: 3000,
            });
          }}
        />
      )}

      {deleteClient && (
        <ClientDeleteDialog
          client={deleteClient}
          open={!!deleteClient}
          onClose={handleDeleteClose}
          onSuccess={onRefresh}
        />
      )}

      {statusClient && (
        <ClientStatusDialog
          client={statusClient}
          open={!!statusClient}
          onClose={handleStatusClose}
          onChangeStatus={handleStatusChange}
        />
      )}
    </>
  );
};
