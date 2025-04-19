
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { AddServiceDialog } from "@/components/services/AddServiceDialog";
import { ServicesList } from "@/components/services/ServicesList";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function ServicesPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      try {
        // Removendo verificação de sessão temporariamente para teste
        const { data, error } = await supabase
          .from("services")
          .select("*");
          
        if (error) {
          console.error("Error fetching services:", error);
          throw error;
        }
        
        console.log("Services fetched:", data);
        return data || [];
      } catch (error) {
        console.error("Error in services query:", error);
        return [];
      }
    },
  });

  // Filtragem de serviços com base no termo de pesquisa
  const filteredServices = services?.filter(service => 
    service.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        <CardHeader className="border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle>Seus Serviços</CardTitle>
          <div className="relative w-full sm:w-64">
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
            <div className="p-6 space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <ServicesList services={filteredServices || []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
