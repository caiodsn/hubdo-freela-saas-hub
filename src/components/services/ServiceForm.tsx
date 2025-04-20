
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ServiceDurationSelect } from "./ServiceDurationSelect";
import { Service, ServiceType } from "@/types/business";

interface ServiceFormProps {
  form: Partial<Service>;
  setForm: (form: any) => void;
  onSubmit: () => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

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
        
        <div className="space-y-2">
          <Label>Tipo de Serviço</Label>
          <RadioGroup
            value={form.type || 'fixed'}
            onValueChange={(value: ServiceType) => setForm({ 
              ...form, 
              type: value,
              hourly_rate: value === 'hourly' ? form.price || 0 : undefined,
              price: value === 'hourly' ? form.hourly_rate || 0 : form.price || 0
            })}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="fixed" id="fixed" />
              <Label htmlFor="fixed">Valor Fixo</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="hourly" id="hourly" />
              <Label htmlFor="hourly">Por Hora</Label>
            </div>
          </RadioGroup>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="price">
            {form.type === 'hourly' ? 'Valor por hora (R$)' : 'Valor (R$)'}
          </Label>
          <Input
            id="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="0,00"
            value={form.type === 'hourly' ? form.hourly_rate || '' : form.price || ''}
            onChange={(e) => {
              const value = parseFloat(e.target.value) || 0;
              setForm({ 
                ...form, 
                price: form.type === 'hourly' ? form.price : value,
                hourly_rate: form.type === 'hourly' ? value : form.hourly_rate
              });
            }}
            required
          />
        </div>

        <div className="space-y-2">
          <Label>Duração do Serviço</Label>
          <ServiceDurationSelect
            value={form.duration || ''}
            onChange={(duration) => setForm({ ...form, duration })}
          />
        </div>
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
