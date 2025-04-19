
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

interface CreateContractDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateContractDialog({ open, onOpenChange }: CreateContractDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Como deseja criar o contrato?</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <Button
            variant="outline"
            className="flex items-center justify-start gap-2 h-auto p-4"
            onClick={() => {
              // Implement custom contract creation
              onOpenChange(false);
            }}
          >
            <FileText className="h-5 w-5" />
            <div className="text-left">
              <div className="font-semibold">Personalizado</div>
              <div className="text-sm text-muted-foreground">
                Crie seu contrato do zero
              </div>
            </div>
          </Button>
          <Button
            variant="outline"
            className="flex items-center justify-start gap-2 h-auto p-4"
            onClick={() => {
              // Implement template selection
              onOpenChange(false);
            }}
          >
            <FileText className="h-5 w-5" />
            <div className="text-left">
              <div className="font-semibold">Modelos Prontos</div>
              <div className="text-sm text-muted-foreground">
                Use um de nossos modelos pré-definidos
              </div>
            </div>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
