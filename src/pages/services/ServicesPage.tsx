
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { AddServiceDialog } from "@/components/services/AddServiceDialog";
import { ServicesList } from "@/components/services/ServicesList";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Service } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function ServicesPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from("services")
          .select("*");
          
        if (error) {
          console.error("Error fetching services:", error);
          throw error;
        }
        
        // Map the database response to match our Service type
        const mappedServices: Service[] = (data || []).map(service => ({
          id: service.id,
          name: service.name,
          description: service.description || undefined,
          type: service.type,
          price: service.price,
          hourly_rate: service.hourly_rate || undefined,
          recurrence: service.recurrence || undefined,
          duration: service.duration || undefined,
          deadline: service.deadline || undefined,
          user_id: service.user_id,
          userId: service.user_id, // Add missing fields
          created_at: service.created_at,
          updated_at: service.updated_at,
          createdAt: service.created_at, // Add missing fields
        }));

        return mappedServices;
      } catch (error) {
        console.error("Error in services query:", error);
        return [];
      }
    },
  });

  const filteredServices = services?.filter(service => 
    service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Heading
          title="Serviços"
          description="Gerencie os serviços que você oferece"
        />
        <AddServiceDialog />
      </div>

      <Card>
        <CardHeader className="border-b space-y-4">
          <CardTitle>Seus Serviços</CardTitle>
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar serviços..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              <Skeleton className="h-48" />
              <Skeleton className="h-48" />
              <Skeleton className="h-48" />
            </div>
          ) : (
            <ServicesList services={filteredServices || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
