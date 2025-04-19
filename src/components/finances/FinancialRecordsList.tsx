
import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useFinancialData } from "@/hooks/useFinancialData";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { EditFinancialRecordDialog } from "./EditFinancialRecordDialog";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueryClient } from "@tanstack/react-query";

interface FinancialRecordsListProps {
  dateRange: { from: Date; to: Date };
}

export function FinancialRecordsList({ dateRange }: FinancialRecordsListProps) {
  const { financialRecords, loading, error } = useFinancialData(dateRange);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<string | null>(null);
  const [recordToEdit, setRecordToEdit] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState('todos');

  const toggleExpand = (id: string) => {
    setExpandedRecord(expandedRecord === id ? null : id);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('financial_records')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Invalidate the query to refresh data
      queryClient.invalidateQueries({ queryKey: ['financialRecords'] });
      
      toast({
        title: "Registro excluído",
        description: "O registro financeiro foi removido com sucesso.",
      });
      
      setRecordToDelete(null);
    } catch (error) {
      console.error('Error deleting record:', error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Falha ao excluir o registro. Por favor, tente novamente.",
      });
    }
  };

  const handleEdit = (record: any) => {
    setRecordToEdit(record);
  };

  const formatCategoryName = (category: string) => {
    const categoryMap: Record<string, string> = {
      salary: "Salário",
      freelance: "Trabalho Freelance",
      investments: "Investimentos",
      other_income: "Outras Receitas",
      rent: "Aluguel/Hipoteca",
      utilities: "Serviços Públicos",
      food: "Alimentação",
      transportation: "Transporte",
      entertainment: "Entretenimento",
      health: "Saúde",
      education: "Educação",
      taxes: "Impostos",
      subscriptions: "Assinaturas",
      other_expense: "Outras Despesas"
    };
    
    return categoryMap[category] || category;
  };

  const formatRecurrenceType = (type: string | null) => {
    if (!type) return "";
    
    const recurrenceMap: Record<string, string> = {
      daily: "Diária",
      weekly: "Semanal",
      monthly: "Mensal",
      yearly: "Anual"
    };
    
    return recurrenceMap[type] || type;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <p>Carregando registros financeiros...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-600">Erro ao carregar registros financeiros: {error}</p>
      </div>
    );
  }

  if (financialRecords.length === 0) {
    return (
      <div className="text-center p-8 border border-dashed rounded-md border-gray-300">
        <p className="text-gray-500">Nenhum registro financeiro encontrado para o período selecionado.</p>
        <p className="text-sm mt-2">Tente alterar o intervalo de datas ou adicionar um novo registro.</p>
      </div>
    );
  }

  // Filter records based on selected tab
  const filteredRecords = financialRecords.filter(record => {
    if (activeTab === 'todos') return true;
    if (activeTab === 'receitas') return record.type === 'income';
    if (activeTab === 'despesas') return record.type === 'expense';
    if (activeTab === 'recorrentes') return record.is_recurring;
    return true;
  });

  return (
    <div className="space-y-4">
      <Tabs defaultValue="todos" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4 mb-4">
          <TabsTrigger value="todos">Todos</TabsTrigger>
          <TabsTrigger value="receitas">Receitas</TabsTrigger>
          <TabsTrigger value="despesas">Despesas</TabsTrigger>
          <TabsTrigger value="recorrentes">Recorrentes</TabsTrigger>
        </TabsList>
      </Tabs>
      
      <div className="grid grid-cols-1 gap-4">
        {filteredRecords.map((record) => (
          <Card key={record.id} className={`overflow-hidden transition-all ${
            record.type === 'income' ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'
          }`}>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="font-semibold">{record.description}</span>
                  <div className="flex items-center space-x-2 flex-wrap">
                    <span className="text-sm text-gray-500">
                      {new Date(record.date).toLocaleDateString()}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {formatCategoryName(record.category)}
                    </Badge>
                    {record.is_recurring && (
                      <Badge className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 border-none">
                        <RefreshCw className="h-3 w-3 mr-1" />
                        {formatRecurrenceType(record.recurrence_type)}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`font-semibold ${record.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {record.type === 'income' ? '+' : '-'} R$ {record.amount.toFixed(2)}
                  </span>
                  <div className="flex space-x-2 mt-1">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEdit(record)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700" 
                      onClick={() => setRecordToDelete(record.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Confirmation dialog for deletion */}
      <AlertDialog open={!!recordToDelete} onOpenChange={(open) => !open && setRecordToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Registro</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este registro financeiro? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => recordToDelete && handleDelete(recordToDelete)}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit dialog */}
      {recordToEdit && (
        <EditFinancialRecordDialog 
          record={recordToEdit} 
          open={!!recordToEdit} 
          onOpenChange={(open) => !open && setRecordToEdit(null)} 
        />
      )}
    </div>
  );
}
