
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { AppSettings } from "@/types";

type AppSettingsContextType = {
  settings: AppSettings;
  refreshSettings: () => Promise<void>;
  isLoading: boolean;
};

const defaultSettings: AppSettings = {
  login_title: 'HubdoFreela',
  login_subtitle: 'Gerencie seu negócio freelancer de forma simples',
  primary_color: '#4767ED',
  secondary_color: '#7E69AB',
  logo_url: null
};

const AppSettingsContext = createContext<AppSettingsContextType>({
  settings: defaultSettings,
  refreshSettings: async () => {},
  isLoading: false
});

export const useAppSettings = () => useContext(AppSettingsContext);

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(false);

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
        }
        return;
      }

      if (data) {
        setSettings(data as AppSettings);
        
        // Apply CSS variables for colors
        document.documentElement.style.setProperty('--brand-primary', data.primary_color);
        document.documentElement.style.setProperty('--brand-secondary', data.secondary_color);
      }
    } catch (error) {
      console.error('Error in fetchSettings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return (
    <AppSettingsContext.Provider 
      value={{ 
        settings, 
        refreshSettings: fetchSettings,
        isLoading
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
};
