
import { Bell, Search } from "lucide-react";

export function Header() {
  return (
    <header className="h-14 border-b bg-white px-6 flex items-center justify-between">
      <div className="flex items-center">
        <img 
          src="/logo.svg" 
          alt="Logo" 
          className="h-8 w-8" 
        />
      </div>
      <div className="flex items-center gap-4">
        <button className="p-2 rounded-full hover:bg-gray-100">
          <Search size={22} />
        </button>
        <button className="p-2 rounded-full hover:bg-gray-100 relative">
          <Bell size={22} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
      </div>
    </header>
  )
}
