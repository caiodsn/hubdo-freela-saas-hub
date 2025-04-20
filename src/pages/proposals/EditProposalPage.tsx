
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Proposal } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { ProposalStepForm } from "@/components/proposals/ProposalStepForm";

export default function EditProposalPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: proposal, isLoading } = useQuery({
    queryKey: ["proposal", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("proposals")
        .select(`
          *,
          client:clients(id, first_name, last_name, company_name, trading_name, type),
          items:proposal_items(*)
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as unknown as Proposal;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => navigate("/proposals")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <Skeleton className="h-8 w-40" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-60" />
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="space-y-6">
        <Button variant="outline" size="sm" onClick={() => navigate("/proposals")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Proposta não encontrada</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => navigate("/proposals")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Editar Proposta</h1>
        <div></div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar: {proposal.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <ProposalStepForm 
            initialData={proposal} 
            onSuccess={() => navigate('/proposals')} 
            isEditing={true}
          />
        </CardContent>
      </Card>
    </div>
  );
}
