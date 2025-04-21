
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { EyeIcon, EyeOffIcon, LogInIcon, AlertCircle, Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { useAppSettings } from "@/contexts/AppSettingsContext";

export default function Login() {
  const { signIn } = useAuth();
  const { settings } = useAppSettings();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });
  
  // Redirect if already authenticated
  useAuthRedirect();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
    
    if (loginError) {
      setLoginError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);

    try {
      if (!formData.email || !formData.password) {
        throw new Error("Por favor, preencha todos os campos");
      }

      const { error } = await signIn(formData.email, formData.password);
      
      if (error) {
        console.error("Login failed:", error);
        if (error.message.includes("Email not confirmed")) {
          setLoginError("Por favor, confirme seu email antes de fazer login");
        } else if (error.message.includes("Invalid login credentials")) {
          setLoginError("Email ou senha incorretos");
        } else if (error.message.includes("Perfil de usuário não encontrado")) {
          setLoginError("Perfil de usuário não encontrado. Por favor, crie uma conta.");
        } else {
          setLoginError(error.message);
        }
      }
    } catch (error: any) {
      console.error("Login error:", error);
      setLoginError(error.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          {settings.logo_url && (
            <img 
              src={settings.logo_url} 
              alt="Logo" 
              className="mx-auto h-16 mb-4 object-contain"
              style={{ maxWidth: 180 }}
            />
          )}
          <h1 
            className="text-3xl font-extrabold" 
            style={{ color: settings.primary_color }}
          >
            {settings.login_title || "HubdoFreela"}
          </h1>
          <p className="mt-2 text-gray-600">{settings.login_subtitle || "Gerencie seu negócio freelancer de forma simples"}</p>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="text-xl">Entrar</CardTitle>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {loginError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start">
                  <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{loginError}</span>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className="border-gray-300"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Senha</Label>
                  <Link
                    to="/forgot-password"
                    className="text-sm hover:underline"
                    style={{ color: settings.primary_color }}
                  >
                    Esqueceu a senha?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="********"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="pr-10 border-gray-300"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4" />
                    ) : (
                      <EyeIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="remember" 
                  name="remember"
                  checked={formData.remember}
                  onCheckedChange={(checked) => 
                    setFormData({...formData, remember: checked === true})
                  }
                />
                <Label htmlFor="remember" className="text-sm font-normal">
                  Lembrar de mim
                </Label>
              </div>
              
              <div className="py-1 px-2 bg-gray-100 rounded text-xs text-gray-600">
                <p>Credenciais padrão:</p>
                <p>Admin: admin@hubdofreela.com / password123</p>
                <p>Usuário: subscriber@hubdofreela.com / password123</p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button
                type="submit"
                className="w-full"
                disabled={isLoggingIn}
                style={{ 
                  backgroundColor: settings.primary_color,
                  borderColor: settings.primary_color
                }}
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  <>
                    <LogInIcon className="mr-2 h-4 w-4" />
                    Entrar
                  </>
                )}
              </Button>
              <div className="text-center text-sm">
                Não possui uma conta?{" "}
                <Link
                  to="/register"
                  className="font-medium hover:underline"
                  style={{ color: settings.primary_color }}
                >
                  Criar uma conta
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
