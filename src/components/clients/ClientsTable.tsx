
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
        <div className="text-center py-10">
          <p className="text-muted-foreground">Nenhum cliente encontrado</p>
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">
                    {client.type === 'individual' 
                      ? `${client.first_name} ${client.last_name || ''}` 
                      : client.trading_name}
                  </TableCell>
                  <TableCell>{client.email}</TableCell>
                  <TableCell>
                    {client.type === 'individual' ? 'Pessoa Física' : 'Pessoa Jurídica'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={client.status === 'active' ? "success" : "secondary"}>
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
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setEditClient(client)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusClient(client)}>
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
                          className="text-red-600 focus:text-red-600"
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
          onSuccess={onRefresh}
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
