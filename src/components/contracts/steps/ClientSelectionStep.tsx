
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Client } from '@/types/clients';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, UserPlus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface ClientSelectionStepProps {
  formData: any;
  updateFormData: (data: Partial<any>) => void;
}

export function ClientSelectionStep({ formData, updateFormData }: ClientSelectionStepProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients-for-contract'],
    queryFn: async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user?.id) {
          throw new Error('Usuário não autenticado');
        }
        
        const { data, error } = await supabase
          .from('clients')
          .select('*')
          .eq('user_id', session.user.id)
          .eq('status', 'active')
          .order('created_at', { ascending: false });
        
        if (error) {
          throw error;
        }
        
        return data || [];
      } catch (error) {
        console.error('Erro ao carregar clientes:', error);
        return [];
      }
    }
  });

  useEffect(() => {
    // Auto-select the first client if none is selected
    if (clients?.length && !formData.client_id) {
      updateFormData({ client_id: clients[0].id });
    }
  }, [clients, formData.client_id, updateFormData]);

  const filteredClients = clients?.filter((client: Client) => {
    if (!searchTerm) return true;
    
    // For individual clients
    if (client.type === 'individual') {
      return `${client.first_name} ${client.last_name}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    }
    
    // For business clients
    return client.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           client.trading_name?.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  const getClientName = (client: Client) => {
    if (client.type === 'individual') {
      return `${client.first_name} ${client.last_name}`;
    }
    return client.company_name || client.trading_name || 'Empresa sem nome';
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-semibold mb-4">Selecione o Cliente</h3>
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

  if (!clients?.length) {
    return (
      <div className="text-center py-8">
        <h3 className="text-xl font-semibold mb-4">Nenhum Cliente Cadastrado</h3>
        <p className="mb-6 text-muted-foreground">
          Você precisa cadastrar pelo menos um cliente para criar um contrato.
        </p>
        <Button asChild>
          <a href="/clients">
            <UserPlus className="mr-2 h-4 w-4" />
            Cadastrar Cliente
          </a>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold mb-4">Selecione o Cliente</h3>
        <div className="relative mb-6">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            type="search"
            placeholder="Buscar clientes..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredClients.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-muted-foreground">Nenhum cliente encontrado para "{searchTerm}"</p>
        </div>
      ) : (
        <RadioGroup 
          value={formData.client_id} 
          onValueChange={(value) => updateFormData({ client_id: value })}
          className="space-y-3"
        >
          {filteredClients.map((client: Client) => (
            <Card
              key={client.id}
              className={`border transition-colors ${formData.client_id === client.id ? 'border-primary bg-primary/5' : ''}`}
            >
              <CardContent className="flex items-center p-4">
                <RadioGroupItem
                  value={client.id}
                  id={`client-${client.id}`}
                  className="mr-4"
                />
                <Label htmlFor={`client-${client.id}`} className="flex-1 cursor-pointer">
                  <div>
                    <div className="font-medium">{getClientName(client)}</div>
                    <div className="text-sm text-muted-foreground">{client.email}</div>
                    {client.phone && (
                      <div className="text-sm text-muted-foreground">{client.phone}</div>
                    )}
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
