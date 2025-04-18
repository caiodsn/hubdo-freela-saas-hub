
import { WelcomeCard } from "@/components/dashboard/WelcomeCard";
import { StepsList } from "@/components/dashboard/StepsList";
import { ActionsList } from "@/components/dashboard/ActionsList";
import { FinanceSummary } from "@/components/dashboard/FinanceSummary";
import { ActiveProjects } from "@/components/dashboard/ActiveProjects";

export default function Dashboard() {
  // Mock data for steps
  const onboardingSteps = [
    { id: "1", title: "Criar uma conta", completed: true },
    { id: "2", title: "Completar seus dados", completed: true },
    { id: "3", title: "Cadastrar seus serviços", completed: false },
  ];

  // Mock data for projects
  const projects = [
    {
      id: "1",
      title: "Campanha Redes Sociais Q3",
      client: "Empresa ABC",
      status: "in_progress" as const,
      deadline: "30/06/2023",
    },
    {
      id: "2",
      title: "Website Institucional",
      client: "Globex Industries",
      status: "in_progress" as const,
      deadline: "15/07/2023",
    },
    {
      id: "3",
      title: "Identidade Visual",
      client: "João Silva",
      status: "pending" as const,
      deadline: "10/06/2023",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <WelcomeCard userName="Usuário" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Onboarding Steps */}
        <div className="md:col-span-3">
          <StepsList steps={onboardingSteps} />
        </div>

        {/* Actions */}
        <div className="md:col-span-3">
          <ActionsList />
        </div>

        {/* Financial Summary */}
        <div className="md:col-span-3">
          <FinanceSummary revenue={5280} expenses={1420} profit={3860} />
        </div>

        {/* Active Projects */}
        <div className="md:col-span-3">
          <ActiveProjects projects={projects} />
        </div>
      </div>
    </div>
  );
}
