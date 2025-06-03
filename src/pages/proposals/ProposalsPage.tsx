
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Proposal } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { NewProposalDialog } from "@/components/proposals/NewProposalDialog";
import { ProposalsTable } from "@/components/proposals/ProposalsTable";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function ProposalsPage() {
  const { data: proposals, isLoading } = useQuery({
    queryKey: ["proposals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("proposals")
        .select(`
          *,
          client:clients(id, first_name, last_name, company_name, trading_name, type),
          items:proposal_items(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as unknown as Proposal[];
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Propostas</h1>
        <NewProposalDialog />
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Suas Propostas</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-16 w-full" />
              ))}
            </div>
          ) : proposals?.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">Nenhuma proposta encontrada</h3>
              <p className="text-muted-foreground mb-4">Comece criando sua primeira proposta comercial.</p>
              <NewProposalDialog>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Proposta
                </Button>
              </NewProposalDialog>
            </div>
          ) : (
            <ProposalsTable proposals={proposals || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
