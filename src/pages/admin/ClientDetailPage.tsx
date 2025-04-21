
import React from 'react';
import { useParams } from 'react-router-dom';

export default function ClientDetailPage() {
  const { id } = useParams();
  
  return (
    <div>
      <h1 className="text-2xl font-bold">Client Details</h1>
      <p>Viewing details for client ID: {id}</p>
    </div>
  );
}
