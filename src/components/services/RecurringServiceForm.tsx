
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Database } from "@/integrations/supabase/types";

type RecurrencePeriod = Database["public"]["Enums"]["recurrence_period"];

interface RecurringServiceFormProps {
  form: {
    name: string;
    description: string;
    price: number;
    recurrence: RecurrencePeriod;
  };
  setForm: (form: {
    name: string;
    description: string;
    price: number;
    recurrence: RecurrencePeriod;
  }) => void;
  onSubmit: () => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

export default function RecurringServiceForm({
  form,
  setForm,
  onSubmit,
  onCancel,
  submitLabel = "Adicionar Serviço"
}: RecurringServiceFormProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nome do serviço</Label>
          <Input
            id="name"
            placeholder="Nome do serviço"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="description">Especificações</Label>
          <Textarea
            id="description"
            placeholder="Detalhes sobre o serviço..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="recurrence">Recorrência</Label>
          <Select
            value={form.recurrence}
            onValueChange={(value: RecurrencePeriod) => setForm({ ...form, recurrence: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Diário</SelectItem>
              <SelectItem value="weekly">Semanal</SelectItem>
              <SelectItem value="monthly">Mensal</SelectItem>
              <SelectItem value="quarterly">Trimestral</SelectItem>
              <SelectItem value="yearly">Anual</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="price">Valor (R$)</Label>
          <Input
            id="price"
            type="number"
            placeholder="0.00"
            value={form.price || ""}
            onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
            required
          />
        </div>
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onCancel}>
          Voltar
        </Button>
        <Button 
          onClick={onSubmit}
          disabled={!form.name || form.price <= 0 || !form.recurrence}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
