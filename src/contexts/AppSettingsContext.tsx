
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppSettings } from "@/types";

type AppSettingsContextType = {
  settings: AppSettings;
  refreshSettings: () => Promise<void>;
  isLoading: boolean;
};

const defaultSettings: AppSettings = {
  id: '',
  business_name: 'HubdoFreela',
  business_logo: '',
  primary_color: '#4767ED',
  accent_color: '#7E69AB',
  login_background: '',
  user_id: '',
  created_at: '',
  updated_at: '',
  logo_url: null,
  secondary_color: '#7E69AB',
  login_title: 'HubdoFreela',
  login_subtitle: 'Gerencie seu negócio freelancer de forma simples'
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

  // This would be a real implementation in a full app
  const fetchSettings = async () => {
    try {
      setIsLoading(true);
      // API call would go here
      // For now, just use default settings
      setSettings(defaultSettings);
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
