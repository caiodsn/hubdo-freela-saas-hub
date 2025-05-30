
import { WelcomeCard } from "@/components/dashboard/WelcomeCard";
import { StepsList } from "@/components/dashboard/StepsList";
import { ActionsList } from "@/components/dashboard/ActionsList";
import { FinanceSummary } from "@/components/dashboard/FinanceSummary";
import { ActiveProjects } from "@/components/dashboard/ActiveProjects";
import { Card, CardContent } from "@/components/ui/card";
import { useFinancialData } from '@/hooks/useFinancialData';

export default function Dashboard() {
  const onboardingSteps = [
    { id: "1", title: "Criar uma conta", completed: true },
    { id: "2", title: "Completar seus dados", completed: true },
    { id: "3", title: "Cadastrar seus serviços", completed: true },
  ];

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

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  const dateRange = {
    from: new Date(currentYear, currentMonth, 1),
    to: new Date(currentYear, currentMonth + 1, 0)
  };

  const { financialRecords, loading } = useFinancialData(dateRange);

  const calculateFinancialSummary = () => {
    if (!financialRecords?.length) return { revenue: 0, expenses: 0, profit: 0 };

    const summary = financialRecords.reduce(
      (acc, record) => {
        const amount = Number(record.amount) || 0;
        if (record.type === 'income') {
          acc.revenue += amount;
        } else if (record.type === 'expense') {
          acc.expenses += amount;
        }
        return acc;
      },
      { revenue: 0, expenses: 0, profit: 0 }
    );

    summary.profit = summary.revenue - summary.expenses;
    return summary;
  };

  const financialSummary = calculateFinancialSummary();

  const areAllStepsCompleted = onboardingSteps.every(step => step.completed);

  const getMonthName = () => {
    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return monthNames[currentMonth];
  };

  return (
    <div className="space-y-6">
      <WelcomeCard userName="Usuário" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {!areAllStepsCompleted && (
          <div className="md:col-span-3">
            <StepsList steps={onboardingSteps} />
          </div>
        )}

        <div className="md:col-span-3">
          <ActionsList />
        </div>

        <div className="md:col-span-3">
          {loading ? (
            <Card className="bg-white border-none shadow-sm">
              <CardContent className="flex items-center justify-center h-48">
                <p>Carregando dados financeiros...</p>
              </CardContent>
            </Card>
          ) : (
            <FinanceSummary 
              revenue={financialSummary.revenue} 
              expenses={financialSummary.expenses} 
              profit={financialSummary.profit} 
            />
          )}
        </div>

        <div className="md:col-span-3">
          <ActiveProjects projects={projects} />
        </div>
      </div>
    </div>
  );
}
