
import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image } from "lucide-react";
import { AppSettings } from "@/types";

interface AppearanceTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  logoFile: File | null;
  setLogoFile: React.Dispatch<React.SetStateAction<File | null>>;
  logoPreview: string | null;
}

export function AppearanceTab({ 
  settings, 
  setSettings, 
  logoFile, 
  setLogoFile, 
  logoPreview 
}: AppearanceTabProps) {
  return (
    <div className="space-y-4">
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
            onChange={(e) => setSettings(prev => ({...prev, secondary_color: e.target.value}))}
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
    </div>
  );
}
