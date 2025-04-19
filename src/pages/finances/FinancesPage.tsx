
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FinancialRecordsList } from "@/components/finances/FinancialRecordsList";
import { FinancialSummary } from "@/components/finances/FinancialSummary";
import { FinancialCharts } from "@/components/finances/FinancialCharts";
import { TaxConfigurationManager } from "@/components/finances/TaxConfigurationManager";
import { DateRangePicker } from "@/components/finances/DateRangePicker";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { AddFinancialRecordDialog } from "@/components/finances/AddFinancialRecordDialog";

export default function FinancesPage() {
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(new Date().getFullYear(), 0, 1),
    to: new Date()
  });
  const [isAddRecordDialogOpen, setIsAddRecordDialogOpen] = useState(false);

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Finanças</h1>
        <Button 
          onClick={() => setIsAddRecordDialogOpen(true)}
          className="flex items-center gap-2"
        >
          <PlusIcon className="h-4 w-4" />
          Adicionar Registro
        </Button>
      </div>

      <DateRangePicker 
        dateRange={dateRange} 
        onDateRangeChange={setDateRange} 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Resumo Financeiro</CardTitle>
          </CardHeader>
          <CardContent>
            <FinancialSummary dateRange={dateRange} />
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Gráficos Financeiros</CardTitle>
          </CardHeader>
          <CardContent>
            <FinancialCharts dateRange={dateRange} />
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Registros Financeiros</CardTitle>
          </CardHeader>
          <CardContent>
            <FinancialRecordsList dateRange={dateRange} />
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Configurações de Impostos</CardTitle>
          </CardHeader>
          <CardContent>
            <TaxConfigurationManager />
          </CardContent>
        </Card>
      </div>

      <AddFinancialRecordDialog 
        open={isAddRecordDialogOpen}
        onOpenChange={setIsAddRecordDialogOpen}
      />
    </div>
  );
}
