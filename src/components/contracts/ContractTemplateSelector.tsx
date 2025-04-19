
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText } from 'lucide-react';
import { ContractTemplate, CONTRACT_TEMPLATES_CATEGORIES, getContractTemplatesByCategory } from '@/types/contracts';

interface ContractTemplateSelectorProps {
  onSelect: (template: ContractTemplate) => void;
}

export function ContractTemplateSelector({ onSelect }: ContractTemplateSelectorProps) {
  const [activeCategory, setActiveCategory] = useState('traffic');

  const { data: templates, isLoading, error } = useQuery({
    queryKey: ['contract-templates'],
    queryFn: async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError || !session?.user?.id) {
          console.error("Auth session error:", sessionError);
          throw new Error('Usuário não autenticado');
        }
        
        const { data, error } = await supabase
          .from('contract_templates')
          .select('*')
          .or(`user_id.eq.${session.user.id},is_system.eq.true`)
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error("Database error:", error);
          throw error;
        }
        
        return data || [];
      } catch (error) {
        console.error("Error loading contract templates:", error);
        throw error;
      }
    }
  });

  if (error) {
    console.error("Error loading contract templates:", error);
    return <div>Erro ao carregar modelos de contrato</div>;
  }

  const filteredTemplates = templates 
    ? getContractTemplatesByCategory(templates, activeCategory)
    : [];

  const getTemplatePreviews = () => {
    if (isLoading) {
      return Array(4).fill(0).map((_, index) => (
        <Card key={index} className="w-full">
          <CardHeader>
            <Skeleton className="h-5 w-[200px]" />
            <Skeleton className="h-4 w-[150px]" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-24 w-full" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-9 w-[100px]" />
          </CardFooter>
        </Card>
      ));
    }

    if (filteredTemplates.length === 0) {
      return (
        <div className="text-center py-10 col-span-full">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <FileText className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium mb-2">Nenhum modelo encontrado</h3>
          <p className="text-muted-foreground">
            Não há modelos de contrato disponíveis para esta categoria.
          </p>
        </div>
      );
    }

    return filteredTemplates.map((template) => (
      <Card key={template.id} className="w-full">
        <CardHeader>
          <CardTitle>{template.title}</CardTitle>
          <CardDescription>
            {template.is_system ? 'Modelo do sistema' : 'Modelo personalizado'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="line-clamp-3 text-sm text-muted-foreground">
            {template.content.replace(/<[^>]*>/g, '').substring(0, 150)}...
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={() => onSelect(template)}>
            Selecionar
          </Button>
        </CardFooter>
      </Card>
    ));
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeCategory} onValueChange={setActiveCategory}>
        <TabsList className="w-full grid grid-cols-3">
          {CONTRACT_TEMPLATES_CATEGORIES.map((category) => (
            <TabsTrigger key={category.value} value={category.value}>
              {category.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {CONTRACT_TEMPLATES_CATEGORIES.map((category) => (
          <TabsContent key={category.value} value={category.value} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getTemplatePreviews()}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
