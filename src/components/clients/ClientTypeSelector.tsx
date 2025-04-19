
import React from 'react';
import { User, Building } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface ClientTypeSelectorProps {
  onSelect: (type: 'individual' | 'business') => void;
}

export function ClientTypeSelector({ onSelect }: ClientTypeSelectorProps) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Individual Client Option */}
      <Card 
        className="cursor-pointer hover:border-primary transition-colors"
        onClick={() => onSelect('individual')}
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
        onClick={() => onSelect('business')}
      >
        <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Building className="h-6 w-6 text-primary" />
          </div>
          <h2 className="text-xl font-semibold">Pessoa Jurídica</h2>
          <p className="text-muted-foreground">
            Cadastre empresas com CNPJ, ideal para negócios, empresas e organizações.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
