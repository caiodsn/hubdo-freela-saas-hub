
import { Proposal } from "@/types";
import { ProposalCard } from "./ProposalCard";

interface ProposalGridProps {
  proposals: Proposal[];
}

export function ProposalGrid({ proposals }: ProposalGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {proposals.map((proposal) => (
        <ProposalCard key={proposal.id} proposal={proposal} />
      ))}
    </div>
  );
}
