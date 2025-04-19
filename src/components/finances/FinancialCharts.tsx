
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useFinancialData } from '@/hooks/useFinancialData';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface FinancialChartsProps {
  dateRange: { from: Date; to: Date };
}

export function FinancialCharts({ dateRange }: FinancialChartsProps) {
  const { financialRecords, loading, error } = useFinancialData(dateRange);
  const isMobile = useMediaQuery("(max-width: 768px)");

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  // Prepare data for the income vs expenses chart
  const monthlyData = useMemo(() => {
    if (!financialRecords?.length) return [];

    const months: Record<string, { month: string, income: number, expenses: number }> = {};

    financialRecords.forEach(record => {
      const date = new Date(record.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      const monthName = date.toLocaleString('default', { month: 'short' });

      if (!months[monthKey]) {
        months[monthKey] = {
          month: monthName,
          income: 0,
          expenses: 0
        };
      }

      const amount = Number(record.amount) || 0;
      
      if (record.type === 'income') {
        months[monthKey].income += amount;
      } else if (record.type === 'expense') {
        months[monthKey].expenses += amount;
      }
    });

    return Object.values(months);
  }, [financialRecords]);

  // Prepare data for the expenses by category pie chart
  const categoryData = useMemo(() => {
    if (!financialRecords?.length) return [];

    const categories: Record<string, number> = {};

    financialRecords.forEach(record => {
      if (record.type === 'expense') {
        const category = String(record.category);
        if (!categories[category]) {
          categories[category] = 0;
        }
        categories[category] += Number(record.amount) || 0;
      }
    });

    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [financialRecords]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p>Loading financial charts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-600">Error loading financial data: {error}</p>
      </div>
    );
  }

  if (financialRecords.length === 0) {
    return (
      <div className="text-center p-8 border border-dashed rounded-md border-gray-300 h-64 flex flex-col items-center justify-center">
        <p className="text-gray-500">No financial data available for the selected period.</p>
        <p className="text-sm mt-2">Try changing the date range or add new records.</p>
      </div>
    );
  }

  return (
    <div>
      <Tabs defaultValue="income-expenses">
        <TabsList className="mb-4">
          <TabsTrigger value="income-expenses">Income vs Expenses</TabsTrigger>
          <TabsTrigger value="categories">Expenses by Category</TabsTrigger>
        </TabsList>
        
        <TabsContent value="income-expenses" className="mt-2">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `R$ ${Number(value).toFixed(2)}`} />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#4ade80" />
                <Bar dataKey="expenses" name="Expenses" fill="#f87171" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>
        
        <TabsContent value="categories" className="mt-2">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={!isMobile}
                  label={!isMobile ? ({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%` : undefined}
                  outerRadius={isMobile ? 80 : 120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `R$ ${Number(value).toFixed(2)}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
