
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText } from 'lucide-react';
import { ContractTemplate, CONTRACT_TEMPLATES_CATEGORIES } from '@/types/contracts';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ContractTemplateSelectorProps {
  onSelect: (template: ContractTemplate) => void;
}

export function ContractTemplateSelector({ onSelect }: ContractTemplateSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState('traffic');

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
    return <div>Erro ao carregar modelos de contrato</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4">
        <h3 className="text-lg font-medium">Selecione a categoria do contrato</h3>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Selecione uma categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {CONTRACT_TEMPLATES_CATEGORIES.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          Array(3).fill(0).map((_, index) => (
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
          ))
        ) : templates?.filter(t => t.category === selectedCategory).length === 0 ? (
          <div className="text-center py-10 col-span-full">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium mb-2">Nenhum modelo encontrado</h3>
            <p className="text-muted-foreground">
              Não há modelos de contrato disponíveis para esta categoria.
            </p>
          </div>
        ) : (
          templates?.filter(t => t.category === selectedCategory).map((template) => (
            <Card key={template.id} className="w-full">
              <CardHeader>
                <CardTitle>{template.title}</CardTitle>
                <CardDescription>
                  {template.is_system ? 'Modelo do sistema' : 'Modelo personalizado'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="line-clamp-3 text-sm text-muted-foreground">
                  {template.content.replace(/\*\*(.*?)\*\*/g, '$1').substring(0, 150)}...
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={() => onSelect(template)}>
                  Selecionar
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
