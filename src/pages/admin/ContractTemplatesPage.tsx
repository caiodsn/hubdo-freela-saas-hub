
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContractTemplate, CONTRACT_TEMPLATES_CATEGORIES } from '@/types/contracts';
import { Button } from "@/components/ui/button";
import { Plus, FileText } from "lucide-react";
import { ContractTemplatesTable } from "@/components/admin/templates/ContractTemplatesTable";
import { AddContractTemplateDialog } from "@/components/admin/templates/AddContractTemplateDialog";
import { EditContractTemplateDialog } from "@/components/admin/templates/EditContractTemplateDialog";
import { DeleteContractTemplateDialog } from "@/components/admin/templates/DeleteContractTemplateDialog";

const ContractTemplatesPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('traffic');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);

  const { data: templates, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-contract-templates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contract_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data as ContractTemplate[];
    }
  });

  const handleEditClick = (template: ContractTemplate) => {
    setSelectedTemplate(template);
    setIsEditDialogOpen(true);
  };

  const handleDeleteClick = (template: ContractTemplate) => {
    setSelectedTemplate(template);
    setIsDeleteDialogOpen(true);
  };

  const handleSuccess = () => {
    refetch();
  };

  if (error) {
    return <div className="p-4 text-red-500">Erro ao carregar modelos de contrato</div>;
  }

  const filteredTemplates = templates?.filter(t => 
    selectedCategory === 'all' ? true : t.category === selectedCategory
  ) || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Modelos de Contrato</h1>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Novo Modelo
        </Button>
      </div>

      <Tabs 
        defaultValue={selectedCategory} 
        value={selectedCategory}
        onValueChange={(value) => setSelectedCategory(value)}
        className="w-full"
      >
        <TabsList className="mb-4 flex flex-wrap">
          <TabsTrigger value="all">Todos</TabsTrigger>
          {CONTRACT_TEMPLATES_CATEGORIES.map((category) => (
            <TabsTrigger key={category.value} value={category.value}>
              {category.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-40">
              <p>Carregando modelos de contrato...</p>
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 bg-gray-50 border border-dashed border-gray-300 rounded-md">
              <FileText className="h-10 w-10 text-gray-400 mb-2" />
              <p className="text-gray-500 text-center">
                Nenhum modelo de contrato encontrado para esta categoria.
              </p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => setIsAddDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" /> Criar Modelo
              </Button>
            </div>
          ) : (
            <ContractTemplatesTable 
              templates={filteredTemplates} 
              onEdit={handleEditClick} 
              onDelete={handleDeleteClick}
            />
          )}
        </TabsContent>
      </Tabs>

      <AddContractTemplateDialog
        open={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onSuccess={handleSuccess}
      />

      {selectedTemplate && (
        <>
          <EditContractTemplateDialog
            open={isEditDialogOpen}
            onClose={() => setIsEditDialogOpen(false)}
            onSuccess={handleSuccess}
            template={selectedTemplate}
          />

          <DeleteContractTemplateDialog
            open={isDeleteDialogOpen}
            onClose={() => setIsDeleteDialogOpen(false)}
            onSuccess={handleSuccess}
            template={selectedTemplate}
          />
        </>
      )}
    </div>
  );
};

export default ContractTemplatesPage;
