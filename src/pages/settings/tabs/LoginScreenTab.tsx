
import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image } from "lucide-react";
import { AppSettings } from "@/types";

interface LoginScreenTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  logoPreview: string | null;
}

export function LoginScreenTab({ 
  settings, 
  setSettings, 
  logoPreview 
}: LoginScreenTabProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label>Título da Tela de Login</Label>
        <Input 
          value={settings.login_title}
          onChange={(e) => setSettings(prev => ({...prev, login_title: e.target.value}))}
          placeholder="Título da tela de login"
          className="mt-1"
        />
      </div>
      
      <div>
        <Label>Subtítulo da Tela de Login</Label>
        <Input 
          value={settings.login_subtitle}
          onChange={(e) => setSettings(prev => ({...prev, login_subtitle: e.target.value}))}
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
                className="mx-auto h-16 mb-4 object-contain"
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
    </div>
  );
}
