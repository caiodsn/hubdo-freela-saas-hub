
import React, { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from '@/components/ui/card';
import { UserRegistrationForm } from '@/components/clients/UserRegistrationForm';
import { useNavigate } from 'react-router-dom';

export default function ClientRegisterPage() {
  const [clientType, setClientType] = useState<'individual' | 'business'>('individual');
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
  
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Cadastro de Cliente</h1>
      </div>
      
      <Card className="border rounded-lg shadow-sm">
        <CardContent className="p-6">
          <Tabs 
            defaultValue="individual" 
            value={clientType}
            onValueChange={(value) => setClientType(value as 'individual' | 'business')}
            className="w-full"
          >
            <TabsList className="mb-6 grid w-full grid-cols-2 rounded-lg bg-muted p-1">
              <TabsTrigger value="individual" className="rounded-md">Pessoa Física</TabsTrigger>
              <TabsTrigger value="business" className="rounded-md">Pessoa Jurídica</TabsTrigger>
            </TabsList>
            
            <TabsContent value="individual" className="mt-4">
              <UserRegistrationForm 
                clientType="individual"
                onSuccess={handleSuccess}
              />
            </TabsContent>
            
            <TabsContent value="business" className="mt-4">
              <UserRegistrationForm 
                clientType="business"
                onSuccess={handleSuccess}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
