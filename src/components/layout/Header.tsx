
import { Bell } from "lucide-react";
import { useAppSettings } from "@/contexts/AppSettingsContext";

export function Header() {
  const { settings } = useAppSettings();
  
  return (
    <header className="h-14 border-b bg-white flex items-center sticky top-0 z-10">
      <div className="flex items-center h-full pl-[50px]">
        {settings.logo_url ? (
          <img 
            src={settings.logo_url}
            alt="Logo" 
            className="h-8 w-auto object-contain" 
          />
        ) : (
          <img 
            src="/logo.svg" 
            alt="Logo" 
            className="h-8 w-8" 
          />
        )}
      </div>
      <div className="flex items-center gap-4 ml-auto pr-6">
        <button className="p-2 rounded-full hover:bg-gray-100 relative">
          <Bell size={22} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
      </div>
    </header>
  )
}
