
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BusinessProfileForm from "./BusinessProfileForm";
import AccessDataForm from "./AccessDataForm";
import SocialAndIdForm from "./SocialAndIdForm";
import VisualIdentityForm from "@/components/business/VisualIdentityForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BusinessDataPage() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dados do Negócio</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="business" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="business">Dados do Negócio</TabsTrigger>
              <TabsTrigger value="visual">Identidade Visual</TabsTrigger>
              <TabsTrigger value="social">Redes</TabsTrigger>
              <TabsTrigger value="access">Dados de Acesso</TabsTrigger>
            </TabsList>
            <TabsContent value="business">
              <BusinessProfileForm />
            </TabsContent>
            <TabsContent value="visual">
              <VisualIdentityForm />
            </TabsContent>
            <TabsContent value="social">
              <SocialAndIdForm />
            </TabsContent>
            <TabsContent value="access">
              <AccessDataForm />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
