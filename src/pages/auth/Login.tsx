
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { EyeIcon, EyeOffIcon, LogInIcon, AlertCircle } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isCreatingUsers, setIsCreatingUsers] = useState(false);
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

      console.log(`Attempting to log in with email: ${formData.email}`);
      
      const { error, user } = await signIn(formData.email, formData.password);
      
      if (error) {
        let errorMessage = error.message;
        if (errorMessage.includes("Invalid login credentials")) {
          errorMessage = "Credenciais inválidas. Por favor, verifique seu email e senha.";
        }
        throw new Error(errorMessage);
      }
      
      if (!user) {
        throw new Error("Erro ao fazer login. Por favor, tente novamente.");
      }

      console.log("Login successful");
      
      toast({
        title: "Login bem-sucedido",
        description: `Bem-vindo de volta!`,
      });
      
      // Redirect to the location they were trying to access or to dashboard
      const from = location.state?.from || "/dashboard";
      navigate(from, { replace: true });
      
    } catch (error: any) {
      console.error("Login failed:", error);
      
      setLoginError(error.message);
      
      toast({
        title: "Erro ao fazer login",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const createTestUsers = async () => {
    setIsCreatingUsers(true);
    
    try {
      console.log("Creating test users...");
      
      // Create admin user
      const { data: adminUserData, error: adminError } = await supabase.auth.signUp({
        email: 'admin@hubdofreela.com',
        password: 'password123',
        options: {
          data: { name: 'Admin User' }
        }
      });
      
      if (adminError) {
        throw new Error(`Error creating admin: ${adminError.message}`);
      }
      
      // Create subscriber user
      const { data: subscriberUserData, error: subscriberError } = await supabase.auth.signUp({
        email: 'subscriber@hubdofreela.com',
        password: 'password123',
        options: {
          data: { name: 'Subscriber User' }
        }
      });
      
      if (subscriberError) {
        throw new Error(`Error creating subscriber: ${subscriberError.message}`);
      }
      
      // Wait for triggers to complete
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Set admin role for admin user
      if (adminUserData.user) {
        const { data: appUser, error: userError } = await supabase
          .from('app_users')
          .select('id')
          .eq('email', 'admin@hubdofreela.com')
          .maybeSingle();
          
        if (userError) {
          console.error("Error fetching admin app user:", userError);
        } else if (appUser) {
          const { error: updateError } = await supabase
            .from('app_users')
            .update({ role: 'admin' })
            .eq('id', appUser.id);
            
          if (updateError) {
            console.error("Error updating admin role:", updateError);
          } else {
            console.log("Admin role updated successfully");
          }
        }
      }
      
      toast({
        title: "Usuários de teste criados",
        description: "Agora você pode fazer login com admin@hubdofreela.com ou subscriber@hubdofreela.com (senha: password123)",
      });
      
    } catch (error: any) {
      console.error("Error creating test users:", error);
      toast({
        title: "Erro ao criar usuários de teste",
        description: error.message || "Verifique o console para mais detalhes",
        variant: "destructive"
      });
    } finally {
      setIsCreatingUsers(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-brand-primary">HubdoFreela</h1>
          <p className="mt-2 text-gray-600">Gerencie seu negócio freelancer de forma simples</p>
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
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Senha</Label>
                  <Link
                    to="/forgot-password"
                    className="text-sm text-brand-primary hover:underline"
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
                    className="pr-10"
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
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  className="mt-2 text-xs h-7 w-full"
                  onClick={createTestUsers}
                  disabled={isCreatingUsers || isLoggingIn}
                >
                  {isCreatingUsers ? "Criando usuários..." : "Criar usuários de teste"}
                </Button>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button
                type="submit"
                className="w-full bg-brand-primary hover:bg-brand-primary/90"
                disabled={isLoggingIn}
              >
                {isLoggingIn ? (
                  "Entrando..."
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
                  className="font-medium text-brand-primary hover:underline"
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
