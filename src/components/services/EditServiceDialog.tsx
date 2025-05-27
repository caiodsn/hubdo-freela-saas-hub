
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Service } from "@/types";

interface EditServiceDialogProps {
  service: Service;
  open: boolean;
  onClose: () => void;
}

export function EditServiceDialog({ service, open, onClose }: EditServiceDialogProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "one_time" as "one_time" | "hourly" | "recurring",
    price: "",
    hourly_rate: "",
    recurrence: "monthly" as "daily" | "weekly" | "monthly" | "yearly",
    duration: "",
    deadline: "",
  });

  // Initialize form data when service changes
  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name || "",
        description: service.description || "",
        type: service.type || "one_time",
        price: service.price?.toString() || "",
        hourly_rate: service.hourly_rate?.toString() || "",
        recurrence: (service.recurrence as any) || "monthly",
        duration: service.duration || "",
        deadline: service.deadline || "",
      });
    }
  }, [service]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.type) {
      toast({
        title: "Campos obrigatórios",
        description: "Nome e tipo são obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    if (formData.type === "one_time" && !formData.price) {
      toast({
        title: "Preço obrigatório",
        description: "Para serviços pontuais, o preço é obrigatório.",
        variant: "destructive",
      });
      return;
    }

    if (formData.type === "hourly" && !formData.hourly_rate) {
      toast({
        title: "Valor por hora obrigatório",
        description: "Para serviços por hora, o valor por hora é obrigatório.",
        variant: "destructive",
      });
      return;
    }

    if (formData.type === "recurring" && !formData.price) {
      toast({
        title: "Preço obrigatório",
        description: "Para serviços recorrentes, o preço é obrigatório.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const serviceData = {
        name: formData.name,
        description: formData.description || null,
        type: formData.type,
        price: formData.type !== "hourly" ? parseFloat(formData.price) : 0,
        hourly_rate: formData.type === "hourly" ? parseFloat(formData.hourly_rate) : null,
        recurrence: formData.type === "recurring" ? formData.recurrence : null,
        duration: formData.duration || null,
        deadline: formData.deadline || null,
      };

      const { error } = await supabase
        .from("services")
        .update(serviceData)
        .eq("id", service.id);

      if (error) throw error;

      // Invalidate services query to refresh the list
      await queryClient.invalidateQueries({ queryKey: ['services'] });

      toast({
        title: "Serviço atualizado",
        description: "O serviço foi atualizado com sucesso",
      });

      onClose();
    } catch (error: any) {
      console.error("Error updating service:", error);
      toast({
        title: "Erro ao atualizar serviço",
        description: error.message || "Não foi possível atualizar o serviço. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Editar Serviço</DialogTitle>
          <DialogDescription>
            Edite as informações do serviço.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome do Serviço</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="Ex: Criação de Site"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Descreva o serviço..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Tipo de Serviço</Label>
            <Select value={formData.type} onValueChange={(value) => handleInputChange("type", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="one_time">Pontual</SelectItem>
                <SelectItem value="hourly">Por Hora</SelectItem>
                <SelectItem value="recurring">Recorrente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.type === "one_time" && (
            <div className="space-y-2">
              <Label htmlFor="price">Preço (R$)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => handleInputChange("price", e.target.value)}
                placeholder="0,00"
                required
              />
            </div>
          )}

          {formData.type === "hourly" && (
            <div className="space-y-2">
              <Label htmlFor="hourly_rate">Valor por Hora (R$)</Label>
              <Input
                id="hourly_rate"
                type="number"
                step="0.01"
                min="0"
                value={formData.hourly_rate}
                onChange={(e) => handleInputChange("hourly_rate", e.target.value)}
                placeholder="0,00"
                required
              />
            </div>
          )}

          {formData.type === "recurring" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="recurring_price">Preço (R$)</Label>
                <Input
                  id="recurring_price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => handleInputChange("price", e.target.value)}
                  placeholder="0,00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Recorrência</Label>
                <Select value={formData.recurrence} onValueChange={(value) => handleInputChange("recurrence", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a recorrência" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Diária</SelectItem>
                    <SelectItem value="weekly">Semanal</SelectItem>
                    <SelectItem value="monthly">Mensal</SelectItem>
                    <SelectItem value="yearly">Anual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label>Duração Estimada</Label>
            <Select value={formData.duration} onValueChange={(value) => handleInputChange("duration", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a duração" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24h">24 Horas</SelectItem>
                <SelectItem value="7d">7 Dias</SelectItem>
                <SelectItem value="15d">15 Dias</SelectItem>
                <SelectItem value="30d">1 Mês</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
