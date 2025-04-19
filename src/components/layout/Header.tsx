
import { Logo } from "@/components/ui/logo"

export function Header() {
  return (
    <header className="h-16 border-b bg-white px-6 flex items-center">
      <div className="flex items-center gap-2">
        <img 
          src="/logo.svg" 
          alt="Logo" 
          className="h-10 w-10" 
        />
      </div>
    </header>
  )
}
