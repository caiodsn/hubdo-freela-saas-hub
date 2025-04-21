
import React from 'react';
import { useParams } from 'react-router-dom';

export default function ProposalDetailPage() {
  const { id } = useParams();
  
  return (
    <div>
      <h1 className="text-2xl font-bold">Proposal Details</h1>
      <p>Viewing details for proposal ID: {id}</p>
    </div>
  );
}
