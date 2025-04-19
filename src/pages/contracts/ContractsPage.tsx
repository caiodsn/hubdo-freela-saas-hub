
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ContractsTable } from "@/components/contracts/ContractsTable";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CreateContractDialog } from "@/components/contracts/CreateContractDialog";
import { useState } from "react";
import { EditContractDialog } from "@/components/contracts/EditContractDialog";
import { DeleteContractDialog } from "@/components/contracts/DeleteContractDialog";
import { CustomContractDialog } from "@/components/contracts/CustomContractDialog";
import { TemplateContractDialog } from "@/components/contracts/TemplateContractDialog";

export default function ContractsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isCustomContractDialogOpen, setIsCustomContractDialogOpen] = useState(false);
  const [isTemplateContractDialogOpen, setIsTemplateContractDialogOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<any>(null);

  const handleEditContract = (contract: any) => {
    setSelectedContract(contract);
    setIsEditDialogOpen(true);
  };

  const handleDeleteContract = (contract: any) => {
    setSelectedContract(contract);
    setIsDeleteDialogOpen(true);
  };

  const handleCreateCustomContract = () => {
    setIsCreateDialogOpen(false);
    setIsCustomContractDialogOpen(true);
  };

  const handleCreateTemplateContract = () => {
    setIsCreateDialogOpen(false);
    setIsTemplateContractDialogOpen(true);
  };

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
          <ContractsTable 
            onEdit={handleEditContract}
            onDelete={handleDeleteContract}
          />
        </CardContent>
      </Card>

      <CreateContractDialog 
        open={isCreateDialogOpen} 
        onOpenChange={setIsCreateDialogOpen}
        onCustomContract={handleCreateCustomContract}
        onTemplateContract={handleCreateTemplateContract}
      />

      <EditContractDialog 
        open={isEditDialogOpen} 
        onOpenChange={setIsEditDialogOpen}
        contract={selectedContract}
      />

      <DeleteContractDialog 
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        contract={selectedContract}
      />

      {/* New dialogs for custom contract and template contract creation */}
      <CustomContractDialog
        open={isCustomContractDialogOpen}
        onOpenChange={setIsCustomContractDialogOpen}
      />
      
      <TemplateContractDialog
        open={isTemplateContractDialogOpen}
        onOpenChange={setIsTemplateContractDialogOpen}
      />
    </div>
  );
}
