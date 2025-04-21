
import React from 'react';
import { useParams } from "react-router-dom";
import { Proposal } from "@/types";

export default function PublicProposalPage() {
  const { token } = useParams();
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Proposta Comercial</h1>
        <p className="text-lg text-muted-foreground">Token: {token}</p>
        <p className="text-lg text-muted-foreground">Esta é uma página temporária de visualização de proposta.</p>
      </div>
    </div>
  );
}
