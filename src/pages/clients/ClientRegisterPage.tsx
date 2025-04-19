
import React, { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { UserRegistrationForm } from '@/components/clients/UserRegistrationForm';
import { useNavigate } from 'react-router-dom';
import { User, Users } from 'lucide-react';

export default function ClientRegisterPage() {
  const [selectedType, setSelectedType] = useState<'individual' | 'business' | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const handleSuccess = () => {
    toast({
      title: "Cliente cadastrado com sucesso",
      description: "O cliente foi adicionado à sua lista.",
      duration: 5000,
    });
    navigate('/clients');
  };
  
  // If no type is selected, show the selection menu
  if (!selectedType) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <h1 className="text-3xl font-bold tracking-tight">Cadastro de Cliente</h1>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          {/* Individual Client Option */}
          <Card 
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => setSelectedType('individual')}
          >
            <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-xl font-semibold">Pessoa Física</h2>
              <p className="text-muted-foreground">
                Cadastre clientes individuais com CPF, ideal para profissionais autônomos e pessoas físicas.
              </p>
            </CardContent>
          </Card>
          
          {/* Business Client Option */}
          <Card 
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => setSelectedType('business')}
          >
            <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-xl font-semibold">Pessoa Jurídica</h2>
              <p className="text-muted-foreground">
                Cadastre empresas com CNPJ, ideal para negócios, empresas e organizações.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  
  // If type is selected, show the registration form
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">
          Cadastro de {selectedType === 'individual' ? 'Pessoa Física' : 'Pessoa Jurídica'}
        </h1>
      </div>
      
      <Card className="border rounded-lg shadow-sm">
        <CardContent className="p-6">
          <UserRegistrationForm 
            clientType={selectedType}
            onSuccess={handleSuccess}
          />
          
          <button
            onClick={() => setSelectedType(null)}
            className="mt-4 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            ← Voltar para seleção de tipo
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
