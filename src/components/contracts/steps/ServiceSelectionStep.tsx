
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Search, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface ServiceSelectionStepProps {
  formData: any;
  updateFormData: (data: Partial<any>) => void;
}

// Define a proper interface that matches the database structure
interface DBService {
  id: string;
  name: string;
  description?: string;
  price: number;
  user_id: string;
  created_at: string;
  type: 'hourly' | 'one_time' | 'recurring';
  hourly_rate?: number;
  duration?: string;
  deadline?: string;
  recurrence?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  updated_at: string;
}

export function ServiceSelectionStep({ formData, updateFormData }: ServiceSelectionStepProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: services, isLoading, error } = useQuery({
    queryKey: ['services-for-contract'],
    queryFn: async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user?.id) {
          throw new Error('Usuário não autenticado');
        }
        
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('user_id', session.user.id);
        
        if (error) {
          throw error;
        }
        
        console.log("Services fetched:", data);
        return data || [] as DBService[];
      } catch (error) {
        console.error('Erro ao carregar serviços:', error);
        return [] as DBService[];
      }
    }
  });

  useEffect(() => {
    // Auto-select the first service if none is selected
    if (services?.length && !formData.service_id) {
      updateFormData({ 
        service_id: services[0].id,
        value: services[0].price
      });
    }
  }, [services, formData.service_id, updateFormData]);

  const filteredServices = services?.filter((service: DBService) => {
    if (!searchTerm) return true;
    return service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           service.description?.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  const formatServiceType = (type: string) => {
    switch (type) {
      case 'hourly':
        return 'Por Hora';
      case 'one_time':
        return 'Pontual';
      case 'recurring':
        return 'Recorrente';
      default:
        return type;
    }
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-semibold mb-4">Selecione o Serviço</h3>
          <div className="relative mb-6">
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    console.error("Error fetching services:", error);
    return (
      <div className="text-center py-8 text-red-500">
        <h3 className="text-xl font-semibold mb-4">Erro ao Carregar Serviços</h3>
        <p>Ocorreu um erro ao carregar os serviços. Por favor, tente novamente.</p>
      </div>
    );
  }

  if (!services?.length) {
    return (
      <div className="text-center py-8">
        <h3 className="text-xl font-semibold mb-4">Nenhum Serviço Cadastrado</h3>
        <p className="mb-6 text-muted-foreground">
          Você precisa cadastrar pelo menos um serviço para criar um contrato.
        </p>
        <Button asChild>
          <a href="/services">
            <Package className="mr-2 h-4 w-4" />
            Cadastrar Serviço
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Selecione o Serviço</h3>
        <div className="relative mb-6">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            type="search"
            placeholder="Buscar serviços..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredServices.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-muted-foreground">Nenhum serviço encontrado para "{searchTerm}"</p>
        </div>
      ) : (
        <RadioGroup 
          value={formData.service_id} 
          onValueChange={(value) => {
            const selectedService = services.find((s: DBService) => s.id === value);
            updateFormData({ 
              service_id: value,
              value: selectedService ? selectedService.price : 0
            });
          }}
          className="space-y-3"
        >
          {filteredServices.map((service: DBService) => (
            <Card
              key={service.id}
              className={`border transition-colors ${formData.service_id === service.id ? 'border-primary bg-primary/5' : ''}`}
            >
              <CardContent className="flex items-center p-4">
                <RadioGroupItem
                  value={service.id}
                  id={`service-${service.id}`}
                  className="mr-4"
                />
                <Label htmlFor={`service-${service.id}`} className="flex-1 cursor-pointer">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{service.name}</div>
                      {service.description && (
                        <div className="text-sm text-muted-foreground line-clamp-2">{service.description}</div>
                      )}
                      <div className="text-xs text-muted-foreground mt-1">
                        Tipo: {formatServiceType(service.type)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-primary">
                        {formatCurrency(service.price)}
                      </div>
                    </div>
                  </div>
                </Label>
              </CardContent>
            </Card>
          ))}
        </RadioGroup>
      )}
    </div>
  );
}
