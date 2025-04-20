
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import PlansTable from "@/components/admin/plans/PlansTable";
import AddPlanDialog from "@/components/admin/plans/AddPlanDialog";
import EditPlanDialog from "@/components/admin/plans/EditPlanDialog";
import DeletePlanDialog from "@/components/admin/plans/DeletePlanDialog";

export default function PlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddPlanDialogOpen, setIsAddPlanDialogOpen] = useState(false);
  const [isEditPlanDialogOpen, setIsEditPlanDialogOpen] = useState(false);
  const [isDeletePlanDialogOpen, setIsDeletePlanDialogOpen] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<any>(null);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('plans')
        .select('*')
        .order('price');

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast.error('Falha ao carregar planos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleAddPlan = () => {
    setIsAddPlanDialogOpen(true);
  };

  const handleEditPlan = (plan: any) => {
    setCurrentPlan(plan);
    setIsEditPlanDialogOpen(true);
  };

  const handleDeletePlan = (plan: any) => {
    setCurrentPlan(plan);
    setIsDeletePlanDialogOpen(true);
  };

  const handlePlanAdded = () => {
    fetchPlans();
    setIsAddPlanDialogOpen(false);
    toast.success('Plano adicionado com sucesso');
  };

  const handlePlanUpdated = () => {
    fetchPlans();
    setIsEditPlanDialogOpen(false);
    toast.success('Plano atualizado com sucesso');
  };

  const handlePlanDeleted = () => {
    fetchPlans();
    setIsDeletePlanDialogOpen(false);
    toast.success('Plano excluído com sucesso');
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Gerenciar Planos</h1>
        <Button onClick={handleAddPlan}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Plano
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Planos de Assinatura</CardTitle>
        </CardHeader>
        <CardContent>
          <PlansTable
            plans={plans}
            loading={loading}
            onEdit={handleEditPlan}
            onDelete={handleDeletePlan}
          />
        </CardContent>
      </Card>

      <AddPlanDialog
        open={isAddPlanDialogOpen}
        onOpenChange={setIsAddPlanDialogOpen}
        onPlanAdded={handlePlanAdded}
      />

      {currentPlan && (
        <>
          <EditPlanDialog
            open={isEditPlanDialogOpen}
            onOpenChange={setIsEditPlanDialogOpen}
            onPlanUpdated={handlePlanUpdated}
            plan={currentPlan}
          />

          <DeletePlanDialog
            open={isDeletePlanDialogOpen}
            onOpenChange={setIsDeletePlanDialogOpen}
            onPlanDeleted={handlePlanDeleted}
            plan={currentPlan}
          />
        </>
      )}
    </div>
  );
}
