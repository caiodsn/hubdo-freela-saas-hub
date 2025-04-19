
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
    deadline: string;
  };
  setForm: (form: {
    name: string;
    description: string;
    duration: string;
    hourly_rate: number;
    price: number;
    deadline: string;
  }) => void;
  onSubmit: () => Promise<void>;
  onCancel: () => void;
}

export default function HourlyServiceForm({
  form,
  setForm,
  onSubmit,
  onCancel
}: HourlyServiceFormProps) {
  // Function to update both hourly rate and total price
  const updateHourlyRate = (rate: number) => {
    setForm({
      ...form,
      hourly_rate: rate,
      price: rate // Set the same value for price (can be adjusted if needed)
    });
  };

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
          <Label htmlFor="duration">Tempo estimado (opcional)</Label>
          <Input
            id="duration"
            placeholder="Ex: 10 horas, 2 dias, etc."
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="hourlyRate">Valor hora (R$)</Label>
          <Input
            id="hourlyRate"
            type="number"
            placeholder="0.00"
            value={form.hourly_rate || ""}
            onChange={(e) => updateHourlyRate(parseFloat(e.target.value) || 0)}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="deadline">Prazo de entrega (opcional)</Label>
          <Input
            id="deadline"
            placeholder="Ex: 30/06/2023"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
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
          Adicionar Serviço
        </Button>
      </div>
    </div>
  );
}
