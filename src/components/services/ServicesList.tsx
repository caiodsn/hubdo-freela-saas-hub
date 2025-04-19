
import { useState } from "react";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit2, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Database } from "@/integrations/supabase/types";
import { EditServiceDialog } from "./EditServiceDialog";
import { Service } from "@/types";

// Define service type to match the database schema
type SupabaseService = Database["public"]["Tables"]["services"]["Row"];

interface ServicesListProps {
  services: SupabaseService[];
}

export function ServicesList({ services }: ServicesListProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [serviceToDelete, setServiceToDelete] = useState<string | null>(null);
  const [serviceToEdit, setServiceToEdit] = useState<Service | null>(null);
  
  // Debug: Log services received by the component
  console.log("ServicesList received services:", services);

  // Format currency to BRL
  const formatCurrency = (value: number): string => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  // Format service type to be more readable
  const formatServiceType = (type: string): string => {
    const types = {
      hourly: "Por Hora",
      one_time: "Pontual",
      recurring: "Recorrente"
    };
    return types[type as keyof typeof types] || type;
  };

  // Format recurrence period
  const formatRecurrence = (period?: string): string => {
    if (!period) return "-";
    
    const periods = {
      daily: "Diário",
      weekly: "Semanal",
      monthly: "Mensal",
      quarterly: "Trimestral",
      yearly: "Anual"
    };
    
    return periods[period as keyof typeof periods] || period;
  };

  const handleDeleteService = async (id: string) => {
    try {
      const { error } = await supabase
        .from("services")
        .delete()
        .eq("id", id);
        
      if (error) throw error;
      
      toast({
        title: "Serviço excluído",
        description: "O serviço foi excluído com sucesso",
        duration: 3000,
      });
      
      // Refresh the services list
      queryClient.invalidateQueries({ queryKey: ["services"] });
    } catch (error) {
      console.error("Error deleting service:", error);
      toast({
        title: "Erro ao excluir serviço",
        description: "Não foi possível excluir o serviço. Tente novamente.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setServiceToDelete(null);
    }
  };

  // Map Supabase service to our Service type
  const mapServiceToServiceType = (supabaseService: SupabaseService): Service => {
    return {
      id: supabaseService.id,
      name: supabaseService.name,
      description: supabaseService.description || undefined,
      price: Number(supabaseService.price),
      userId: supabaseService.user_id,
      createdAt: supabaseService.created_at,
      type: supabaseService.type,
      hourly_rate: supabaseService.hourly_rate ? Number(supabaseService.hourly_rate) : undefined,
      duration: supabaseService.duration || undefined,
      deadline: supabaseService.deadline || undefined,
      recurrence: supabaseService.recurrence || undefined,
    };
  };

  // Handle edit service
  const handleEditService = (service: SupabaseService) => {
    const mappedService = mapServiceToServiceType(service);
    setServiceToEdit(mappedService);
  };

  return (
    <div>
      {services.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-muted-foreground">Nenhum serviço cadastrado.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Adicione serviços clicando no botão "Adicionar Serviço".
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Duração/Recorrência</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell className="font-medium">{service.name}</TableCell>
                <TableCell>
                  <Badge variant="outline">{formatServiceType(service.type)}</Badge>
                </TableCell>
                <TableCell>
                  {service.type === "hourly" 
                    ? `${formatCurrency(Number(service.hourly_rate))}/hora` 
                    : formatCurrency(Number(service.price))}
                </TableCell>
                <TableCell>
                  {service.type === "hourly" || service.type === "one_time" 
                    ? service.duration || "-" 
                    : formatRecurrence(service.recurrence || undefined)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end space-x-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleEditService(service)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    
                    <AlertDialog open={serviceToDelete === service.id} onOpenChange={(open) => !open && setServiceToDelete(null)}>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => setServiceToDelete(service.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir Serviço</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja excluir este serviço? Esta ação não pode ser desfeita.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => handleDeleteService(service.id)}
                            className="bg-red-500 hover:bg-red-600"
                          >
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
      )}

      {serviceToEdit && (
        <EditServiceDialog
          service={serviceToEdit}
          open={true}
          onClose={() => setServiceToEdit(null)}
        />
      )}
    </div>
  );
}
