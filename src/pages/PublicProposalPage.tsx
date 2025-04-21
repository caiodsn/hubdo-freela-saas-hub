
import React from 'react';
import { useParams } from 'react-router-dom';

export default function PublicProposalPage() {
  const { token } = useParams();
  
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">Proposal View</h1>
      <p>Viewing public proposal with token: {token}</p>
    </div>
  );
}
