
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { AddServiceDialog } from "@/components/services/AddServiceDialog";
import { ServicesList } from "@/components/services/ServicesList";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

export default function ServicesPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      // Use a static ID for development or the actual logged-in user ID
      const userId = "00000000-0000-0000-0000-000000000000";
      
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq('user_id', userId);
        
      if (error) throw error;
      return data || [];
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Heading
          title="Serviços"
          description="Gerencie os serviços que você oferece"
        />
        <AddServiceDialog />
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Seus Serviços</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <ServicesList services={services || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
