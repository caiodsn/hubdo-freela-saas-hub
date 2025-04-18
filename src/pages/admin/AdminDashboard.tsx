
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { Users, CreditCard, BadgeDollarSign, Clock } from "lucide-react";

export default function AdminDashboard() {
  // Mock data for admin dashboard
  const stats = {
    activeUsers: 124,
    premiumUsers: 68,
    trialUsers: 42,
    inactiveUsers: 14,
    monthlyRecurringRevenue: 12450,
    averageRevenuePerUser: 145,
  };

  // Mock data for users
  const users = [
    { 
      id: "1", 
      name: "Carlos Silva", 
      email: "carlos@example.com", 
      status: "active", 
      plan: "premium",
      registered: "12/04/2023"
    },
    { 
      id: "2", 
      name: "Ana Oliveira", 
      email: "ana@example.com", 
      status: "active", 
      plan: "premium",
      registered: "05/05/2023"
    },
    { 
      id: "3", 
      name: "Pedro Santos", 
      email: "pedro@example.com", 
      status: "trial", 
      plan: "basic",
      registered: "18/05/2023"
    },
    { 
      id: "4", 
      name: "Julia Costa", 
      email: "julia@example.com", 
      status: "inactive", 
      plan: "basic",
      registered: "01/03/2023"
    },
    { 
      id: "5", 
      name: "Marcos Pereira", 
      email: "marcos@example.com", 
      status: "trial", 
      plan: "premium",
      registered: "22/05/2023"
    },
  ];

  const userStatusColors = {
    active: "bg-green-100 text-green-800 hover:bg-green-100",
    trial: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    inactive: "bg-gray-100 text-gray-800 hover:bg-gray-100",
    defaulted: "bg-red-100 text-red-800 hover:bg-red-100",
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Painel Administrativo</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Usuários Ativos"
          value={stats.activeUsers}
          icon={<Users className="h-5 w-5" />}
          trend={{ value: 12, positive: true }}
          description="vs. mês anterior"
        />
        <StatCard
          title="Usuários Premium"
          value={stats.premiumUsers}
          icon={<CreditCard className="h-5 w-5" />}
          trend={{ value: 8, positive: true }}
          description="vs. mês anterior"
        />
        <StatCard
          title="Receita Recorrente"
          value={formatCurrency(stats.monthlyRecurringRevenue)}
          icon={<BadgeDollarSign className="h-5 w-5" />}
          trend={{ value: 15, positive: true }}
          description="vs. mês anterior"
        />
        <StatCard
          title="Usuários em Trial"
          value={stats.trialUsers}
          icon={<Clock className="h-5 w-5" />}
          trend={{ value: 5, positive: true }}
          description="vs. mês anterior"
        />
      </div>

      {/* User Distribution Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subscription Plans Table */}
        <Card className="bg-white border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">Planos de Assinatura</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead>Usuários</TableHead>
                  <TableHead>Recursos</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Plano Básico</TableCell>
                  <TableCell>{formatCurrency(49.90)}/mês</TableCell>
                  <TableCell>56</TableCell>
                  <TableCell>Limitado</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Plano Profissional</TableCell>
                  <TableCell>{formatCurrency(99.90)}/mês</TableCell>
                  <TableCell>68</TableCell>
                  <TableCell>Completo</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Trial</TableCell>
                  <TableCell>Gratuito (14 dias)</TableCell>
                  <TableCell>42</TableCell>
                  <TableCell>Limitado</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* User Status Stats */}
        <Card className="bg-white border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">Status dos Usuários</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Ativos</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2.5">
                    <div className="bg-green-500 h-2.5 rounded-full" style={{ width: '55%' }}></div>
                  </div>
                  <span className="text-sm font-medium">{stats.activeUsers} (55%)</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span>Premium</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: '30%' }}></div>
                  </div>
                  <span className="text-sm font-medium">{stats.premiumUsers} (30%)</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span>Trial</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2.5">
                    <div className="bg-yellow-500 h-2.5 rounded-full" style={{ width: '10%' }}></div>
                  </div>
                  <span className="text-sm font-medium">{stats.trialUsers} (10%)</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span>Inativos</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2.5">
                    <div className="bg-red-500 h-2.5 rounded-full" style={{ width: '5%' }}></div>
                  </div>
                  <span className="text-sm font-medium">{stats.inactiveUsers} (5%)</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Users Table */}
      <Card className="bg-white border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl">Usuários Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Plano</TableHead>
                <TableHead>Registrado em</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        userStatusColors[user.status as keyof typeof userStatusColors]
                      }
                    >
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.plan}</TableCell>
                  <TableCell>{user.registered}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
