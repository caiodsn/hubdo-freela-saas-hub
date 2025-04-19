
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

interface EditServiceDialogProps {
  service: Service;
  open: boolean;
  onClose: () => void;
}

export function EditServiceDialog({ service, open, onClose }: EditServiceDialogProps) {
  const [step, setStep] = useState(2); // Start at form step since we know the type
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form data for different service types
  const [oneTimeForm, setOneTimeForm] = useState({
    name: service.name,
    description: service.description || "",
    duration: service.duration || "",
    price: Number(service.price),
    deadline: service.deadline || "",
  });

  const [hourlyForm, setHourlyForm] = useState({
    name: service.name,
    description: service.description || "",
    duration: service.duration || "",
    hourly_rate: Number(service.hourly_rate || 0),
    price: Number(service.price),
    deadline: service.deadline || "",
  });

  const [recurringForm, setRecurringForm] = useState({
    name: service.name,
    description: service.description || "",
    price: Number(service.price),
    recurrence: service.recurrence || "monthly",
  });

  const handleSubmit = async () => {
    try {
      let updateData = {};

      if (service.type === 'hourly') {
        updateData = {
          name: hourlyForm.name,
          description: hourlyForm.description || null,
          duration: hourlyForm.duration || null,
          price: hourlyForm.price,
          hourly_rate: hourlyForm.hourly_rate,
          deadline: hourlyForm.deadline || null,
        };
      } else if (service.type === 'one_time') {
        updateData = {
          name: oneTimeForm.name,
          description: oneTimeForm.description || null,
          duration: oneTimeForm.duration || null,
          price: oneTimeForm.price,
          deadline: oneTimeForm.deadline || null,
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
          setForm={setRecurringForm} 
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

