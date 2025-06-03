
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Edit } from "lucide-react";
import { useState } from "react";
import { EditProposalForm } from "./EditProposalForm";
import { Proposal } from "@/types";

interface EditProposalDialogProps {
  proposal: Proposal;
  children?: React.ReactNode;
}

export function EditProposalDialog({ proposal, children }: EditProposalDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm">
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Proposta: {proposal.title}</DialogTitle>
        </DialogHeader>
        <EditProposalForm proposal={proposal} onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
