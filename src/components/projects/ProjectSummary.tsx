
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Briefcase, CheckCircle, Clock } from "lucide-react";

interface ProjectSummaryProps {
  inProgress: number;
  completed: number;
  pending: number;
}

export function ProjectSummary({ inProgress, completed, pending }: ProjectSummaryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <StatCard
        title="Projetos em Andamento"
        value={inProgress.toString()}
        icon={<Briefcase />}
        className="bg-blue-50"
      />
      <StatCard
        title="Projetos Concluídos"
        value={completed.toString()}
        icon={<CheckCircle />}
        className="bg-green-50"
      />
      <StatCard
        title="Projetos para Iniciar"
        value={pending.toString()}
        icon={<Clock />}
        className="bg-amber-50"
      />
    </div>
  );
}
