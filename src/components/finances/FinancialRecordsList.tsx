
import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useFinancialData } from "@/hooks/useFinancialData";
import { Button } from "@/components/ui/button";
import { Pencil, Trash } from "lucide-react";

interface FinancialRecordsListProps {
  dateRange: { from: Date; to: Date };
}

export function FinancialRecordsList({ dateRange }: FinancialRecordsListProps) {
  const { financialRecords, loading, error } = useFinancialData(dateRange);
  const { toast } = useToast();
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    try {
      // Em uma implementação real, isso excluiria o registro via Supabase
      toast({
        title: "Registro excluído",
        description: "O registro financeiro foi removido.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Falha ao excluir o registro. Por favor, tente novamente.",
      });
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedRecord(expandedRecord === id ? null : id);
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

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        {financialRecords.map((record) => (
          <Card key={record.id} className={`overflow-hidden transition-all ${
            record.type === 'income' ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'
          }`}>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="font-semibold">{record.description}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {new Date(record.date).toLocaleDateString()}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100">
                      {record.category}
                    </span>
                    {record.is_recurring && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                        Recorrente
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`font-semibold ${record.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {record.type === 'income' ? '+' : '-'} R$ {record.amount.toFixed(2)}
                  </span>
                  <div className="flex space-x-2 mt-1">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleDelete(record.id)}>
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
