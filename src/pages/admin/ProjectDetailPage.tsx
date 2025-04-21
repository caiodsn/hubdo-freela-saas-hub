
import React from 'react';
import { useParams } from 'react-router-dom';

export default function ProjectDetailPage() {
  const { id } = useParams();
  
  return (
    <div>
      <h1 className="text-2xl font-bold">Project Details</h1>
      <p>Viewing details for project ID: {id}</p>
    </div>
  );
}
