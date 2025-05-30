
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRightIcon } from "lucide-react";

interface FinanceSummaryProps {
  revenue: number;
  expenses: number;
  profit: number;
}

export const FinanceSummary = ({ revenue, expenses, profit }: FinanceSummaryProps) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getMonthName = () => {
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return monthNames[new Date().getMonth()];
  };

  const currentMonth = getMonthName();

  return (
    <Card className="bg-white border-none shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl">Suas finanças</CardTitle>
        <a
          href="/finances"
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          Ver mais <ArrowRightIcon className="ml-1 h-4 w-4" />
        </a>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
          <div className="rounded-lg bg-green-50 p-4">
            <div className="text-sm font-medium text-gray-500 mb-1">
              Receita em {currentMonth}
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(revenue)}
            </div>
          </div>
          <div className="rounded-lg bg-red-50 p-4">
            <div className="text-sm font-medium text-gray-500 mb-1">
              Despesas em {currentMonth}
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(expenses)}
            </div>
          </div>
          <div className="rounded-lg bg-blue-50 p-4">
            <div className="text-sm font-medium text-gray-500 mb-1">
              Lucro em {currentMonth}
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(profit)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
