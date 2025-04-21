
import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Lock, Image, Palette } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AppSettings } from "@/types";
import { useAppSettings } from '@/contexts/AppSettingsContext';

// Componentes de abas
import { AppearanceTab } from '../settings/tabs/AppearanceTab';
import { LoginScreenTab } from '../settings/tabs/LoginScreenTab';

export default function AppSettingsPage() {
  const { settings: globalSettings, refreshSettings } = useAppSettings();
  const [settings, setSettings] = useState<AppSettings>(globalSettings);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sincroniza com as configurações globais quando elas forem carregadas
  useEffect(() => {
    setSettings(globalSettings);
    if (globalSettings.logo_url) {
      setLogoPreview(globalSettings.logo_url);
    }
  }, [globalSettings]);

  // Quando um novo logo for selecionado, cria uma prévia
  useEffect(() => {
    if (logoFile) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(logoFile);
    }
  }, [logoFile]);

  const handleLogoUpload = async () => {
    if (!logoFile) return null;

    try {
      const fileExt = logoFile.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;
      const filePath = `app_logo/${fileName}`;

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

      // Use the updated RPC function to update settings
      const { data, error } = await supabase.rpc('update_app_settings', {
        p_login_title: settings.login_title,
        p_login_subtitle: settings.login_subtitle,
        p_primary_color: settings.primary_color,
        p_secondary_color: settings.secondary_color,
        p_logo_url: logoUrl
      });

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Configurações atualizadas",
        description: "As configurações do aplicativo foram salvas com sucesso."
      });
      
      // Refresh global settings after saving
      await refreshSettings();
      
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

  // Password reset section
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  
  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      setPasswordError("A senha deve ter pelo menos 6 caracteres");
      return;
    }
    
    setIsLoading(true);
    setPasswordError(null);
    
    try {
      // Update the password without requiring the current one
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      
      if (error) throw error;
      
      toast({
        title: "Senha atualizada",
        description: "Sua senha foi atualizada com sucesso."
      });
      
      // Clear the password field
      setNewPassword('');
      
    } catch (error: any) {
      console.error('Error resetting password:', error);
      setPasswordError(error?.message || 'Erro ao atualizar a senha');
      
      toast({
        title: "Erro",
        description: `Não foi possível atualizar a senha. ${error?.message || ''}`,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Divisão em componentes menores para as abas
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
          <TabsTrigger value="password">Alterar Senha</TabsTrigger>
        </TabsList>
        
        <TabsContent value="appearance" className="space-y-4">
          <AppearanceTab 
            settings={settings} 
            setSettings={setSettings} 
            logoFile={logoFile}
            setLogoFile={setLogoFile}
            logoPreview={logoPreview}
          />
        </TabsContent>
        
        <TabsContent value="login" className="space-y-4">
          <LoginScreenTab 
            settings={settings}
            setSettings={setSettings}
            logoPreview={logoPreview}
          />
        </TabsContent>
        
        <TabsContent value="password" className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nova Senha</Label>
              <Input 
                id="new-password" 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Digite uma nova senha"
              />
              {passwordError && (
                <p className="text-sm text-red-500">{passwordError}</p>
              )}
            </div>
            
            <Button 
              onClick={handleResetPassword} 
              disabled={isLoading || !newPassword}
            >
              {isLoading ? 'Atualizando...' : 'Atualizar Senha'}
            </Button>
          </div>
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
