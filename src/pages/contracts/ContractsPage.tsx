
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ContractsTable } from "@/components/contracts/ContractsTable";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CreateContractDialog } from "@/components/contracts/CreateContractDialog";
import { useState } from "react";

export default function ContractsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Contratos</h1>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Contrato
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Seus Contratos</CardTitle>
        </CardHeader>
        <CardContent>
          <ContractsTable />
        </CardContent>
      </Card>

      <CreateContractDialog 
        open={isCreateDialogOpen} 
        onOpenChange={setIsCreateDialogOpen}
      />
    </div>
  );
}
