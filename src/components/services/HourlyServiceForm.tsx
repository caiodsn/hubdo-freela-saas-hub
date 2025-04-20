
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface HourlyServiceFormProps {
  form: {
    name: string;
    description: string;
    duration: string;
    hourly_rate: number;
    price: number;
  };
  setForm: (form: any) => void;
  onSubmit: () => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

export default function HourlyServiceForm({
  form,
  setForm,
  onSubmit,
  onCancel,
  submitLabel = "Adicionar Serviço"
}: HourlyServiceFormProps) {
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
          <Label htmlFor="duration">Duração (horas)</Label>
          <div className="flex space-x-2">
            <Input
              id="duration"
              type="number"
              placeholder="Número de horas"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              min="1"
            />
            <span className="flex items-center">hora(s)</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="hourly_rate">Valor por hora (R$)</Label>
          <Input
            id="hourly_rate"
            type="number"
            placeholder="0.00"
            value={form.hourly_rate || ""}
            onChange={(e) => setForm({ 
              ...form, 
              hourly_rate: parseFloat(e.target.value) || 0,
              price: parseFloat(e.target.value) || 0
            })}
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
          disabled={!form.name || form.hourly_rate <= 0}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
