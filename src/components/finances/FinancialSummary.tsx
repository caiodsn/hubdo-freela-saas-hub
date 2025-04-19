
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { useFinancialData } from '@/hooks/useFinancialData';

interface FinancialSummaryProps {
  dateRange: { from: Date; to: Date };
}

export function FinancialSummary({ dateRange }: FinancialSummaryProps) {
  const { financialRecords, loading, error } = useFinancialData(dateRange);

  // Define interface for the summary object
  interface FinancialSummary {
    totalIncome: number;
    totalExpenses: number;
    balance: number;
    incomeCount: number;
    expenseCount: number;
  }

  // Calculate financial summaries
  const calculateSummary = (): FinancialSummary => {
    if (!financialRecords?.length) return {
      totalIncome: 0,
      totalExpenses: 0,
      balance: 0,
      incomeCount: 0,
      expenseCount: 0
    };

    const summary = financialRecords.reduce(
      (acc, record) => {
        const amount = Number(record.amount) || 0;

        if (record.type === 'income') {
          acc.totalIncome += amount;
          acc.incomeCount += 1;
        } else if (record.type === 'expense') {
          acc.totalExpenses += amount;
          acc.expenseCount += 1;
        }

        return acc;
      },
      { totalIncome: 0, totalExpenses: 0, incomeCount: 0, expenseCount: 0, balance: 0 }
    );

    summary.balance = summary.totalIncome - summary.totalExpenses;
    
    return summary;
  };

  const summary = calculateSummary();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-24">
        <p>Carregando resumo financeiro...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-600">Erro ao carregar resumo financeiro: {error}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="bg-green-50">
        <CardContent className="flex flex-col items-center justify-center p-6">
          <h3 className="text-lg font-semibold text-gray-700">Receita Total</h3>
          <p className="text-2xl font-bold text-green-600">R$ {summary.totalIncome.toFixed(2)}</p>
          <p className="text-sm text-gray-500 mt-1">{summary.incomeCount} registros</p>
        </CardContent>
      </Card>

      <Card className="bg-red-50">
        <CardContent className="flex flex-col items-center justify-center p-6">
          <h3 className="text-lg font-semibold text-gray-700">Despesa Total</h3>
          <p className="text-2xl font-bold text-red-600">R$ {summary.totalExpenses.toFixed(2)}</p>
          <p className="text-sm text-gray-500 mt-1">{summary.expenseCount} registros</p>
        </CardContent>
      </Card>

      <Card className={`${summary.balance >= 0 ? 'bg-blue-50' : 'bg-amber-50'}`}>
        <CardContent className="flex flex-col items-center justify-center p-6">
          <h3 className="text-lg font-semibold text-gray-700">Saldo</h3>
          <p className={`text-2xl font-bold ${summary.balance >= 0 ? 'text-blue-600' : 'text-amber-600'}`}>
            R$ {summary.balance.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {summary.balance >= 0 ? 'Saldo positivo' : 'Saldo negativo'}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
