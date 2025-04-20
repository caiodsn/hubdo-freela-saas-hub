
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface PlansTableProps {
  plans: any[];
  loading: boolean;
  onEdit: (plan: any) => void;
  onDelete: (plan: any) => void;
}

export default function PlansTable({ plans, loading, onEdit, onDelete }: PlansTableProps) {
  const getPlanTypeBadge = (planType: string) => {
    switch (planType) {
      case 'trial':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Trial</Badge>;
      case 'monthly':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Mensal</Badge>;
      case 'quarterly':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Trimestral</Badge>;
      case 'biannual':
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Semestral</Badge>;
      case 'annual':
        return <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">Anual</Badge>;
      default:
        return <Badge variant="outline">{planType}</Badge>;
    }
  };

  const getTrialDurationDisplay = (plan: any) => {
    if (plan.type !== 'trial') return '-';
    return `${plan.trial_days} dias`;
  };

  const getPriceDisplay = (plan: any) => {
    if (plan.type === 'trial') return 'Gratuito';
    return formatCurrency(plan.price);
  };

  // Count only enabled features in a plan
  const getEnabledFeaturesCount = (plan: any) => {
    if (!plan.features || !Array.isArray(plan.features)) return 0;
    return plan.features.filter((feature: any) => feature.enabled).length;
  };

  if (loading) {
    return <div className="flex justify-center py-8">Carregando planos...</div>;
  }

  if (plans.length === 0) {
    return <div className="text-center py-8 text-gray-500">Nenhum plano encontrado. Crie seu primeiro plano.</div>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Preço</TableHead>
            <TableHead>Trial</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Recursos</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {plans.map((plan) => (
            <TableRow key={plan.id}>
              <TableCell className="font-medium">{plan.name}</TableCell>
              <TableCell>{getPlanTypeBadge(plan.type)}</TableCell>
              <TableCell>{getPriceDisplay(plan)}</TableCell>
              <TableCell>{getTrialDurationDisplay(plan)}</TableCell>
              <TableCell>
                {plan.is_active ? (
                  <Badge className="bg-green-50 text-green-700 border-green-200">Ativo</Badge>
                ) : (
                  <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Inativo</Badge>
                )}
              </TableCell>
              <TableCell>{getEnabledFeaturesCount(plan)} recursos</TableCell>
              <TableCell className="text-right space-x-2">
                <Button variant="ghost" size="sm" onClick={() => onEdit(plan)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDelete(plan)}>
                  <Trash className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
