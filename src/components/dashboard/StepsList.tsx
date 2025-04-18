
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  id: string;
  title: string;
  completed: boolean;
}

interface StepsListProps {
  steps: Step[];
}

export const StepsList = ({ steps }: StepsListProps) => {
  return (
    <Card className="mt-6 bg-white border-none shadow-sm">
      <CardContent className="pt-6">
        <h3 className="text-lg font-medium mb-4">
          Comece sua jornada com o pé direito, você está quase lá!
        </h3>
        <p className="text-sm text-muted-foreground mb-6">
          Freelancers que prezam pela organização e completam o perfil têm mais chances de conseguir novos clientes.
        </p>

        <div className="grid gap-4">
          {steps.map((step) => (
            <div
              key={step.id}
              className={cn(
                "flex items-center p-4 rounded-lg border",
                step.completed && "bg-green-50 border-green-200"
              )}
            >
              {step.completed ? (
                <CheckCircle2 className="h-6 w-6 text-green-500 mr-3" />
              ) : (
                <Circle className="h-6 w-6 text-muted-foreground mr-3" />
              )}
              <span className="font-medium">{step.title}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
