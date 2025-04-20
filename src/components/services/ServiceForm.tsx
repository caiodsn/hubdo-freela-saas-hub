
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Service, RecurrencePeriod } from "@/types/business";

interface ServiceFormProps {
  form: Partial<Service>;
  setForm: (form: any) => void;
  onSubmit: () => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

const recurrencePeriods: { value: RecurrencePeriod; label: string }[] = [
  { value: 'weekly', label: 'Semanal' },
  { value: 'biweekly', label: 'Quinzenal' },
  { value: 'monthly', label: 'Mensal' },
  { value: 'quarterly', label: 'Trimestral' },
  { value: 'semiannual', label: 'Semestral' },
  { value: 'yearly', label: 'Anual' },
];

export function ServiceForm({
  form,
  setForm,
  onSubmit,
  onCancel,
  submitLabel = "Adicionar Serviço"
}: ServiceFormProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nome do serviço</Label>
          <Input
            id="name"
            placeholder="Nome do serviço"
            value={form.name || ''}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="description">Descrição</Label>
          <Textarea
            id="description"
            placeholder="Descrição detalhada do serviço..."
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
          />
        </div>

        {form.type === 'hourly' && (
          <div className="space-y-2">
            <Label htmlFor="hourly_rate">Valor por hora (R$)</Label>
            <Input
              id="hourly_rate"
              type="number"
              min="0"
              step="0.01"
              placeholder="0,00"
              value={form.hourly_rate || ''}
              onChange={(e) => setForm({ 
                ...form, 
                hourly_rate: parseFloat(e.target.value) || 0,
                price: parseFloat(e.target.value) || 0
              })}
              required
            />
          </div>
        )}

        {form.type !== 'hourly' && (
          <div className="space-y-2">
            <Label htmlFor="price">Valor (R$)</Label>
            <Input
              id="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0,00"
              value={form.price || ''}
              onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
              required
            />
          </div>
        )}

        {form.type === 'recurring' && (
          <div className="space-y-2">
            <Label>Período de Recorrência</Label>
            <Select 
              value={form.recurrence || ''} 
              onValueChange={(value: RecurrencePeriod) => setForm({ ...form, recurrence: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o período" />
              </SelectTrigger>
              <SelectContent>
                {recurrencePeriods.map((period) => (
                  <SelectItem key={period.value} value={period.value}>
                    {period.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button 
          onClick={onSubmit}
          disabled={!form.name || (form.type === 'hourly' ? !form.hourly_rate : !form.price)}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
