import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DateTimePicker } from "@/components/ui/date-time-picker";

interface OneTimeServiceFormProps {
  form: {
    name: string;
    description: string;
    duration: string;
    price: number;
    deadline: string;
    duration_type?: "days" | "weeks" | "months";
  };
  setForm: (form: any) => void;
  onSubmit: () => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

export default function OneTimeServiceForm({
  form,
  setForm,
  onSubmit,
  onCancel,
  submitLabel = "Adicionar Serviço"
}: OneTimeServiceFormProps) {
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
          <Label>Tipo de Duração</Label>
          <Select
            value={form.duration_type || "days"}
            onValueChange={(value: "days" | "weeks" | "months") => 
              setForm({ ...form, duration_type: value, duration: "" })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="days">Dias</SelectItem>
              <SelectItem value="weeks">Semanas</SelectItem>
              <SelectItem value="months">Meses</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="duration">Duração</Label>
          <div className="flex space-x-2">
            <Input
              id="duration"
              type="number"
              placeholder={`Número de ${form.duration_type || 'dias'}`}
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              min="1"
            />
            <span className="flex items-center">
              {form.duration_type || 'dia(s)'}
            </span>
          </div>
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
        
        <div className="space-y-2">
          <Label>Prazo de entrega</Label>
          <DateTimePicker
            value={form.deadline ? new Date(form.deadline) : undefined}
            onChange={(date) => setForm({ 
              ...form, 
              deadline: date ? date.toISOString() : "" 
            })}
          />
        </div>
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onCancel}>
          Voltar
        </Button>
        <Button 
          onClick={onSubmit}
          disabled={!form.name || form.price <= 0}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
