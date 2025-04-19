
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Database } from "@/integrations/supabase/types";

type ServiceType = Database["public"]["Enums"]["service_type"];

interface ServiceTypeSelectionProps {
  serviceType: ServiceType | null;
  setServiceType: (type: ServiceType) => void;
  onNext: () => void;
}

export default function ServiceTypeSelection({ 
  serviceType, 
  setServiceType, 
  onNext 
}: ServiceTypeSelectionProps) {
  return (
    <div className="space-y-6">
      <div className="pb-4">
        <p className="text-sm text-muted-foreground">Selecione o tipo de serviço que você deseja adicionar:</p>
      </div>
      
      <RadioGroup 
        value={serviceType || ""} 
        onValueChange={(value) => setServiceType(value as ServiceType)}
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Card className={`cursor-pointer ${serviceType === 'hourly' ? 'border-primary' : ''}`} 
                onClick={() => setServiceType('hourly')}>
            <CardHeader>
              <RadioGroupItem value="hourly" id="hourly" className="sr-only" />
              <CardTitle>Por Hora</CardTitle>
              <CardDescription>Serviço cobrado por hora trabalhada</CardDescription>
            </CardHeader>
            <CardContent>
              <Label htmlFor="hourly">Ideal para consultoria, desenvolvimento e trabalhos por demanda.</Label>
            </CardContent>
          </Card>
          
          <Card className={`cursor-pointer ${serviceType === 'one_time' ? 'border-primary' : ''}`}
                onClick={() => setServiceType('one_time')}>
            <CardHeader>
              <RadioGroupItem value="one_time" id="one_time" className="sr-only" />
              <CardTitle>Pontual</CardTitle>
              <CardDescription>Serviço cobrado uma única vez</CardDescription>
            </CardHeader>
            <CardContent>
              <Label htmlFor="one_time">Ideal para entregas específicas, projetos com escopo fechado.</Label>
            </CardContent>
          </Card>
          
          <Card className={`cursor-pointer ${serviceType === 'recurring' ? 'border-primary' : ''}`}
                onClick={() => setServiceType('recurring')}>
            <CardHeader>
              <RadioGroupItem value="recurring" id="recurring" className="sr-only" />
              <CardTitle>Recorrente</CardTitle>
              <CardDescription>Serviço cobrado periodicamente</CardDescription>
            </CardHeader>
            <CardContent>
              <Label htmlFor="recurring">Ideal para manutenção, assinaturas e serviços contínuos.</Label>
            </CardContent>
          </Card>
        </div>
      </RadioGroup>
      
      <div className="flex justify-end">
        <Button 
          onClick={onNext}
          disabled={!serviceType}
        >
          Próximo
        </Button>
      </div>
    </div>
  );
}
