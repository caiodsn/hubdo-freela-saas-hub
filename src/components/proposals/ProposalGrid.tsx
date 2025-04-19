
import { Proposal } from "@/types";
import { ProposalCard } from "./ProposalCard";

interface ProposalGridProps {
  proposals: Proposal[];
}

export function ProposalGrid({ proposals }: ProposalGridProps) {
  // Se não houver propostas, exibe uma mensagem
  if (!proposals || proposals.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground">Nenhuma proposta encontrada.</p>
      </div>
    );
  }
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {proposals.map((proposal) => (
        <ProposalCard key={proposal.id} proposal={proposal} />
      ))}
    </div>
  );
}
