
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import ServiceTypeSelection from "./ServiceTypeSelection";
import OneTimeServiceForm from "./OneTimeServiceForm";
import HourlyServiceForm from "./HourlyServiceForm";
import RecurringServiceForm from "./RecurringServiceForm";
import { Service } from "@/types";
import { Database } from "@/integrations/supabase/types";

type RecurrencePeriod = Database["public"]["Enums"]["recurrence_period"];

interface EditServiceDialogProps {
  service: Service;
  open: boolean;
  onClose: () => void;
}

export function EditServiceDialog({ service, open, onClose }: EditServiceDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [oneTimeForm, setOneTimeForm] = useState({
    name: service.name,
    description: service.description || "",
    duration: service.duration || "",
    price: Number(service.price),
  });

  const [hourlyForm, setHourlyForm] = useState({
    name: service.name,
    description: service.description || "",
    duration: service.duration || "",
    hourly_rate: Number(service.hourly_rate || 0),
    price: Number(service.price),
  });

  const [recurringForm, setRecurringForm] = useState({
    name: service.name,
    description: service.description || "",
    price: Number(service.price),
    recurrence: (service.recurrence || "monthly") as "daily" | "weekly" | "monthly" | "quarterly" | "yearly",
  });

  const handleSubmit = async () => {
    try {
      let updateData = {};

      if (service.type === 'hourly') {
        updateData = {
          name: hourlyForm.name,
          description: hourlyForm.description || null,
          duration: String(hourlyForm.duration) || null,
          price: hourlyForm.price,
          hourly_rate: hourlyForm.hourly_rate,
        };
      } else if (service.type === 'one_time') {
        updateData = {
          name: oneTimeForm.name,
          description: oneTimeForm.description || null,
          duration: String(oneTimeForm.duration) || null,
          price: oneTimeForm.price,
        };
      } else if (service.type === 'recurring') {
        updateData = {
          name: recurringForm.name,
          description: recurringForm.description || null,
          price: recurringForm.price,
          recurrence: recurringForm.recurrence,
        };
      }

      const { error } = await supabase
        .from("services")
        .update(updateData)
        .eq("id", service.id);

      if (error) throw error;

      toast({
        title: "Serviço atualizado",
        description: "O serviço foi atualizado com sucesso!",
      });
      
      onClose();
      queryClient.invalidateQueries({ queryKey: ["services"] });
    } catch (error) {
      console.error("Error updating service:", error);
      toast({
        title: "Erro ao atualizar serviço",
        description: "Não foi possível atualizar o serviço. Por favor, tente novamente.",
        variant: "destructive",
      });
    }
  };

  const renderContent = () => {
    if (service.type === 'one_time') {
      return (
        <OneTimeServiceForm 
          form={oneTimeForm} 
          setForm={setOneTimeForm} 
          onSubmit={handleSubmit} 
          onCancel={onClose}
          submitLabel="Atualizar Serviço" 
        />
      );
    } else if (service.type === 'hourly') {
      return (
        <HourlyServiceForm 
          form={hourlyForm} 
          setForm={setHourlyForm} 
          onSubmit={handleSubmit} 
          onCancel={onClose}
          submitLabel="Atualizar Serviço" 
        />
      );
    } else if (service.type === 'recurring') {
      return (
        <RecurringServiceForm 
          form={recurringForm} 
          setForm={setRecurringForm as any} 
          onSubmit={handleSubmit} 
          onCancel={onClose}
          submitLabel="Atualizar Serviço" 
        />
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Serviço</DialogTitle>
        </DialogHeader>
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
