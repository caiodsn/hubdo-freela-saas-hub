
import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Lock, Image, Palette } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import AccessDataForm from "@/pages/business/AccessDataForm";
import { AppSettings } from "@/types";

export default function AppSettingsPage() {
  const [settings, setSettings] = useState<AppSettings>({
    login_title: 'HubdoFreela',
    login_subtitle: 'Gerencie seu negócio freelancer de forma simples',
    primary_color: '#4767ED',
    secondary_color: '#7E69AB',
    logo_url: null
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('app_settings')
        .select('*')
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') { // Not found error
        console.error('Error fetching settings:', error);
        return;
      }

      if (data) {
        setSettings(data as AppSettings);
      }
    } catch (error) {
      console.error('Error in fetchSettings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoUpload = async () => {
    if (!logoFile) return null;

    try {
      const fileExt = logoFile.name.split('.').pop();
      const fileName = `logo.${fileExt}`;
      const filePath = `app_logo/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('app_assets')
        .upload(filePath, logoFile, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('app_assets')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast({
        title: "Erro ao fazer upload do logo",
        description: "Não foi possível fazer upload do logo.",
        variant: "destructive"
      });
      return null;
    }
  };

  const handleSaveSettings = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      let logoUrl = settings.logo_url;
      if (logoFile) {
        const uploadedLogoUrl = await handleLogoUpload();
        if (uploadedLogoUrl) logoUrl = uploadedLogoUrl;
      }

      // Prepare the settings data
      const settingsData = {
        login_title: settings.login_title,
        login_subtitle: settings.login_subtitle,
        primary_color: settings.primary_color,
        secondary_color: settings.secondary_color,
        logo_url: logoUrl
      };

      // Buscar as configurações atuais para verificar se já existe um registro
      const { data, error: fetchError } = await supabase
        .from('app_settings')
        .select('id')
        .limit(1);
      
      if (fetchError) throw fetchError;

      let result;
      if (data && data.length > 0) {
        // Atualizar o registro existente
        result = await supabase
          .from('app_settings')
          .update(settingsData)
          .eq('id', data[0].id);
      } else {
        // Criar um novo registro se não existir
        result = await supabase
          .from('app_settings')
          .insert(settingsData);
      }

      if (result.error) {
        throw result.error;
      }

      toast({
        title: "Configurações atualizadas",
        description: "As configurações do aplicativo foram salvas com sucesso."
      });
    } catch (error: any) {
      console.error('Error saving settings:', error);
      setError(error?.message || 'Erro ao salvar configurações');
      toast({
        title: "Erro",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Configurações do Aplicativo</h1>
      
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertTitle>Erro</AlertTitle>
          <AlertDescription>
            Não foi possível salvar as configurações. {error}
          </AlertDescription>
        </Alert>
      )}
      
      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="appearance">Aparência</TabsTrigger>
          <TabsTrigger value="login">Tela de Login</TabsTrigger>
          <TabsTrigger value="access">Alterar Senha</TabsTrigger>
        </TabsList>
        
        <TabsContent value="appearance" className="space-y-4">
          <div>
            <Label>Logo do Aplicativo</Label>
            <div className="flex items-center space-x-4 mt-2">
              <Input 
                type="file" 
                accept="image/*" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setLogoFile(file);
                }}
                className="max-w-xs" 
              />
              <Image className="h-10 w-10" />
            </div>
          </div>
          
          <div>
            <Label>Cor Primária</Label>
            <div className="flex items-center space-x-4 mt-2">
              <Input 
                type="color" 
                value={settings.primary_color}
                onChange={(e) => setSettings({...settings, primary_color: e.target.value})}
              />
              <div 
                className="w-10 h-10 rounded-full border" 
                style={{ backgroundColor: settings.primary_color }}
              />
            </div>
          </div>
          
          <div>
            <Label>Cor Secundária</Label>
            <div className="flex items-center space-x-4 mt-2">
              <Input 
                type="color" 
                value={settings.secondary_color}
                onChange={(e) => setSettings({...settings, secondary_color: e.target.value})}
              />
              <div 
                className="w-10 h-10 rounded-full border" 
                style={{ backgroundColor: settings.secondary_color }}
              />
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="login" className="space-y-4">
          <div>
            <Label>Título da Tela de Login</Label>
            <Input 
              value={settings.login_title}
              onChange={(e) => setSettings({...settings, login_title: e.target.value})}
              placeholder="Título da tela de login"
            />
          </div>
          
          <div>
            <Label>Subtítulo da Tela de Login</Label>
            <Input 
              value={settings.login_subtitle}
              onChange={(e) => setSettings({...settings, login_subtitle: e.target.value})}
              placeholder="Subtítulo da tela de login"
            />
          </div>
        </TabsContent>
        
        <TabsContent value="access">
          <AccessDataForm />
        </TabsContent>
      </Tabs>
      
      <div className="mt-6">
        <Button 
          onClick={handleSaveSettings} 
          disabled={isLoading}
        >
          {isLoading ? 'Salvando...' : 'Salvar Configurações'}
        </Button>
      </div>
    </div>
  );
}
