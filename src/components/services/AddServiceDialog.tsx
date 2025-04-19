
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ServiceTypeSelection from "./ServiceTypeSelection";
import OneTimeServiceForm from "./OneTimeServiceForm";
import HourlyServiceForm from "./HourlyServiceForm";
import RecurringServiceForm from "./RecurringServiceForm";
import { Database } from "@/integrations/supabase/types";
import { z } from "zod";

// Define types to match the database schema
type ServiceType = Database["public"]["Enums"]["service_type"];
type RecurrencePeriod = Database["public"]["Enums"]["recurrence_period"] | undefined;

// Base service schema
const baseServiceSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().optional(),
  price: z.number().min(0, "Valor precisa ser maior que zero"),
});

// Service type-specific schemas
const hourlyServiceSchema = baseServiceSchema.extend({
  hourly_rate: z.number().min(0, "Valor hora precisa ser maior que zero"),
  duration: z.string().optional(),
  deadline: z.string().optional(),
});

const oneTimeServiceSchema = baseServiceSchema.extend({
  duration: z.string().optional(),
  deadline: z.string().optional(),
});

const recurringServiceSchema = baseServiceSchema.extend({
  recurrence: z.enum(["daily", "weekly", "monthly", "quarterly", "yearly"]),
});

export function AddServiceDialog() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [serviceType, setServiceType] = useState<ServiceType | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form data for different service types
  const [oneTimeForm, setOneTimeForm] = useState({
    name: "",
    description: "",
    duration: "",
    price: 0,
    deadline: "",
  });

  const [hourlyForm, setHourlyForm] = useState({
    name: "",
    description: "",
    duration: "",
    hourly_rate: 0,
    price: 0,
    deadline: "",
  });

  const [recurringForm, setRecurringForm] = useState({
    name: "",
    description: "",
    price: 0,
    recurrence: "monthly" as RecurrencePeriod,
  });

  const handleClose = () => {
    setOpen(false);
    setStep(1);
    setServiceType(null);
  };

  const handleSubmit = async () => {
    try {
      console.log("Adding service...");
      
      // Obter a sessão do usuário atual
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        throw sessionError;
      }
      
      const userId = sessionData?.session?.user?.id || "00000000-0000-0000-0000-000000000000";
      console.log("User ID:", userId);

      if (serviceType === 'hourly') {
        const { data, error } = await supabase.from("services").insert({
          name: hourlyForm.name,
          description: hourlyForm.description || null,
          duration: hourlyForm.duration || null,
          price: hourlyForm.price,
          hourly_rate: hourlyForm.hourly_rate,
          deadline: hourlyForm.deadline || null,
          type: serviceType,
          user_id: userId,
        }).select();

        if (error) throw error;
        console.log("Hourly service added:", data);
      } else if (serviceType === 'one_time') {
        const { data, error } = await supabase.from("services").insert({
          name: oneTimeForm.name,
          description: oneTimeForm.description || null,
          duration: oneTimeForm.duration || null,
          price: oneTimeForm.price,
          deadline: oneTimeForm.deadline || null,
          type: serviceType,
          user_id: userId,
        }).select();

        if (error) throw error;
        console.log("One-time service added:", data);
      } else if (serviceType === 'recurring') {
        const { data, error } = await supabase.from("services").insert({
          name: recurringForm.name,
          description: recurringForm.description || null,
          price: recurringForm.price,
          recurrence: recurringForm.recurrence,
          type: serviceType,
          user_id: userId,
        }).select();

        if (error) throw error;
        console.log("Recurring service added:", data);
      }

      toast({
        title: "Serviço adicionado",
        description: "O serviço foi adicionado com sucesso!",
      });
      
      // Reset form and close dialog
      handleClose();
      
      // Invalidate services query to refresh the list
      queryClient.invalidateQueries({ queryKey: ["services"] });
    } catch (error) {
      console.error("Error adding service:", error);
      toast({
        title: "Erro ao adicionar serviço",
        description: "Não foi possível adicionar o serviço. Por favor, tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleNext = () => {
    if (step === 1 && serviceType) {
      setStep(2);
    }
  };

  const renderContent = () => {
    if (step === 1) {
      return (
        <ServiceTypeSelection 
          serviceType={serviceType} 
          setServiceType={setServiceType} 
          onNext={handleNext} 
        />
      );
    }

    if (step === 2) {
      if (serviceType === 'one_time') {
        return (
          <OneTimeServiceForm 
            form={oneTimeForm} 
            setForm={setOneTimeForm} 
            onSubmit={handleSubmit} 
            onCancel={() => setStep(1)} 
          />
        );
      } else if (serviceType === 'hourly') {
        return (
          <HourlyServiceForm 
            form={hourlyForm} 
            setForm={setHourlyForm} 
            onSubmit={handleSubmit} 
            onCancel={() => setStep(1)} 
          />
        );
      } else if (serviceType === 'recurring') {
        return (
          <RecurringServiceForm 
            form={recurringForm} 
            setForm={setRecurringForm} 
            onSubmit={handleSubmit} 
            onCancel={() => setStep(1)} 
          />
        );
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="mb-4">
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Serviço
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? "Adicionar Serviço - Tipo de Serviço" : "Adicionar Serviço - Detalhes"}
          </DialogTitle>
        </DialogHeader>
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
