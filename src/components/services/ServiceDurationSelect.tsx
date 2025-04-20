
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DurationType } from "@/types/business";

interface ServiceDurationSelectProps {
  value: string;
  onChange: (value: string) => void;
}

export function ServiceDurationSelect({ value, onChange }: ServiceDurationSelectProps) {
  const durations: { type: DurationType; label: string }[] = [
    { type: '24h', label: '24 Horas' },
    { type: '7d', label: '7 Dias' },
    { type: '15d', label: '15 Dias' },
    { type: '30d', label: '1 Mês' },
  ];

  const handleCustomDuration = (days: string) => {
    onChange(`${days}d`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {durations.map(({ type, label }) => (
          <Button
            key={type}
            type="button"
            variant={value === type ? "default" : "outline"}
            onClick={() => onChange(type)}
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="custom-duration">Duração personalizada (em dias)</Label>
        <Input
          id="custom-duration"
          type="number"
          min="1"
          placeholder="Digite o número de dias"
          value={value.endsWith('d') ? value.replace('d', '') : ''}
          onChange={(e) => handleCustomDuration(e.target.value)}
        />
      </div>
    </div>
  );
}
