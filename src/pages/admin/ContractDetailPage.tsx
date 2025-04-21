
import React from 'react';
import { useParams } from 'react-router-dom';

export default function ContractDetailPage() {
  const { id } = useParams();
  
  return (
    <div>
      <h1 className="text-2xl font-bold">Contract Details</h1>
      <p>Viewing details for contract ID: {id}</p>
    </div>
  );
}
