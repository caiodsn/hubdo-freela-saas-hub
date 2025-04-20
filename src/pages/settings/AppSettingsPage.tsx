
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
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  // When a new logo file is selected, create a preview
  useEffect(() => {
    if (logoFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(logoFile);
    }
  }, [logoFile]);

  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('app_settings')
        .select('*')
        .limit(1)
        .single();

      if (error) {
        if (error.code !== 'PGRST116') { // Not found error
          console.error('Error fetching settings:', error);
          toast({
            title: "Erro",
            description: "Não foi possível carregar as configurações.",
            variant: "destructive"
          });
        }
        return;
      }

      if (data) {
        setSettings(data as AppSettings);
        if (data.logo_url) {
          setLogoPreview(data.logo_url);
        }
      }
    } catch (error) {
      console.error('Error in fetchSettings:', error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao carregar as configurações.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoUpload = async () => {
    if (!logoFile) return null;

    try {
      const fileExt = logoFile.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = `app_logo/${fileName}`;

      // Create the bucket if it doesn't exist
      const { error: createBucketError } = await supabase.storage
        .createBucket('app_assets', {
          public: true,
          fileSizeLimit: 1024 * 1024 * 2 // 2MB
        });

      if (createBucketError && !createBucketError.message.includes('already exists')) {
        console.error('Error creating bucket:', createBucketError);
      }

      const { error: uploadError } = await supabase.storage
        .from('app_assets')
        .upload(filePath, logoFile, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('app_assets')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error: any) {
      console.error('Error uploading logo:', error);
      toast({
        title: "Erro ao fazer upload do logo",
        description: error.message || "Não foi possível fazer upload do logo.",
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

      // Use a more resilient approach to check and update data
      const { data: existingData, error: fetchError } = await supabase
        .from('app_settings')
        .select('id')
        .limit(1);
      
      if (fetchError) {
        console.error('Error fetching app settings:', fetchError);
        throw new Error(fetchError.message);
      }

      let result;
      
      if (existingData && existingData.length > 0) {
        // Update existing record
        result = await supabase
          .from('app_settings')
          .update(settingsData)
          .eq('id', existingData[0].id);
      } else {
        // Insert new record
        result = await supabase
          .from('app_settings')
          .insert([settingsData]);
      }

      if (result.error) {
        throw new Error(result.error.message);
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
        description: `Não foi possível salvar as configurações. ${error?.message || ''}`,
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
          <div className="space-y-4">
            <Label>Logo do Aplicativo</Label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <Input 
                type="file" 
                accept="image/*" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setLogoFile(file);
                }}
                className="max-w-xs" 
              />
              <div className="flex items-center gap-4">
                {(logoPreview || settings.logo_url) && (
                  <div className="relative w-16 h-16 bg-gray-100 rounded-md overflow-hidden">
                    <img 
                      src={logoPreview || settings.logo_url || ''} 
                      alt="Logo preview" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                {!logoPreview && !settings.logo_url && <Image className="h-10 w-10 text-gray-400" />}
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Cor Primária</Label>
            <div className="flex items-center space-x-4">
              <Input 
                type="color" 
                value={settings.primary_color}
                onChange={(e) => setSettings({...settings, primary_color: e.target.value})}
                className="w-16 h-10"
              />
              <div 
                className="w-10 h-10 rounded-full border" 
                style={{ backgroundColor: settings.primary_color }}
              />
              <div className="text-sm text-gray-600">{settings.primary_color}</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Cor Secundária</Label>
            <div className="flex items-center space-x-4">
              <Input 
                type="color" 
                value={settings.secondary_color}
                onChange={(e) => setSettings({...settings, secondary_color: e.target.value})}
                className="w-16 h-10"
              />
              <div 
                className="w-10 h-10 rounded-full border" 
                style={{ backgroundColor: settings.secondary_color }}
              />
              <div className="text-sm text-gray-600">{settings.secondary_color}</div>
            </div>
          </div>
          
          <div className="mt-4">
            <h3 className="text-lg font-medium mb-2">Visualização das cores</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                className="p-4 rounded-lg text-white flex items-center justify-center h-20" 
                style={{ backgroundColor: settings.primary_color }}
              >
                Cor Primária
              </div>
              <div 
                className="p-4 rounded-lg text-white flex items-center justify-center h-20" 
                style={{ backgroundColor: settings.secondary_color }}
              >
                Cor Secundária
              </div>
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
              className="mt-1"
            />
          </div>
          
          <div>
            <Label>Subtítulo da Tela de Login</Label>
            <Input 
              value={settings.login_subtitle}
              onChange={(e) => setSettings({...settings, login_subtitle: e.target.value})}
              placeholder="Subtítulo da tela de login"
              className="mt-1"
            />
          </div>

          <div className="p-4 border rounded-md mt-4">
            <h3 className="text-lg font-medium mb-4">Visualização</h3>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="text-center">
                {logoPreview || settings.logo_url ? (
                  <img 
                    src={logoPreview || settings.logo_url || ''} 
                    alt="Logo" 
                    className="mx-auto h-16 mb-4"
                  />
                ) : (
                  <div className="mx-auto h-16 mb-4 flex items-center justify-center">
                    <Image className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                <h2 className="text-xl font-bold" style={{ color: settings.primary_color }}>
                  {settings.login_title}
                </h2>
                <p className="text-gray-600 mt-2">{settings.login_subtitle}</p>
              </div>
            </div>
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
          className="w-full sm:w-auto"
        >
          {isLoading ? 'Salvando...' : 'Salvar Configurações'}
        </Button>
      </div>
    </div>
  );
}
