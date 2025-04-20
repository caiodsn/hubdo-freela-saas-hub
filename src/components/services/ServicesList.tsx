
import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit2, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Service } from "@/types/business";
import { EditServiceDialog } from "./EditServiceDialog";

interface ServicesListProps {
  services: Service[];
}

export function ServicesList({ services }: ServicesListProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [serviceToDelete, setServiceToDelete] = useState<string | null>(null);
  const [serviceToEdit, setServiceToEdit] = useState<Service | null>(null);

  const formatDuration = (duration?: string) => {
    if (!duration) return "-";
    
    const presetDurations: Record<string, string> = {
      '24h': '24 Horas',
      '7d': '7 Dias',
      '15d': '15 Dias',
      '30d': '1 Mês',
    };

    return presetDurations[duration] || `${duration.replace('d', '')} dias`;
  };
  
  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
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
      });
      
      queryClient.invalidateQueries({ queryKey: ["services"] });
    } catch (error) {
      console.error("Error deleting service:", error);
      toast({
        title: "Erro ao excluir serviço",
        description: "Não foi possível excluir o serviço. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setServiceToDelete(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      {services.length === 0 ? (
        <div className="col-span-full text-center py-8">
          <p className="text-muted-foreground">Nenhum serviço cadastrado.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Adicione serviços clicando no botão "Adicionar Serviço".
          </p>
        </div>
      ) : (
        services.map((service) => (
          <Card key={service.id} className="flex flex-col">
            <CardContent className="flex-1 pt-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-medium text-lg">{service.name}</h3>
                  {service.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {service.description}
                    </p>
                  )}
                </div>
                <Badge variant="secondary">
                  {service.type === 'hourly' ? 'Por Hora' : 
                   service.type === 'one_time' ? 'Pontual' : 'Recorrente'}
                </Badge>
              </div>

              <div className="space-y-2">
                <p className="text-lg font-semibold text-primary">
                  {service.type === 'hourly' 
                    ? `${formatCurrency(service.hourly_rate || 0)}/hora`
                    : formatCurrency(service.price)}
                </p>
                {service.duration && (
                  <p className="text-sm text-muted-foreground">
                    Duração: {formatDuration(service.duration)}
                  </p>
                )}
              </div>
            </CardContent>

            <CardFooter className="border-t pt-4">
              <div className="flex justify-end space-x-2 w-full">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setServiceToEdit(service)}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                
                <AlertDialog open={serviceToDelete === service.id} onOpenChange={(open) => !open && setServiceToDelete(null)}>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setServiceToDelete(service.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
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
            </CardFooter>
          </Card>
        ))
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
