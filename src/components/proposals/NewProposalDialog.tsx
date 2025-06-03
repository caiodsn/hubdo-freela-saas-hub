
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { NewProposalForm } from "./NewProposalForm";

interface NewProposalDialogProps {
  children?: React.ReactNode;
}

export function NewProposalDialog({ children }: NewProposalDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nova Proposta
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[1000px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Criar Nova Proposta</DialogTitle>
        </DialogHeader>
        <NewProposalForm onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
