import React from 'react';
import { Card } from '@/components/ui/card';

export default function ClientRegisterPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Cadastro de Cliente</h1>
      </div>
      
      <Card className="border rounded-lg shadow-sm">
        {/* Empty card ready for new registration form */}
      </Card>
    </div>
  );
}
