
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { KeyIcon, Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import { supabase } from "@/integrations/supabase/client";

export default function ForgotPassword() {
  const { toast } = useToast();
  const { settings } = useAppSettings();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/reset-password',
      });

      if (error) throw error;

      setSubmitted(true);
      toast({
        title: "Email enviado",
        description: "Verifique sua caixa de entrada para redefinir sua senha.",
      });
    } catch (error: any) {
      console.error('Erro ao enviar email de recuperação:', error);
      toast({
        title: "Erro",
        description: "Não foi possível enviar o email de recuperação. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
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
            <CardTitle className="text-xl">Recuperar senha</CardTitle>
          </CardHeader>
          
          {!submitted ? (
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-600">
                  Digite seu email abaixo e enviaremos um link para redefinir sua senha.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-4">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || !email}
                  style={{ 
                    backgroundColor: settings.primary_color,
                    borderColor: settings.primary_color
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <KeyIcon className="mr-2 h-4 w-4" />
                      Enviar link de recuperação
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          ) : (
            <CardContent className="py-6">
              <div className="text-center">
                <p className="text-green-600 mb-4">
                  ✓ Email enviado com sucesso!
                </p>
                <p className="text-sm text-gray-600">
                  Enviamos um email com instruções para redefinir sua senha.
                  Por favor, verifique sua caixa de entrada.
                </p>
              </div>
            </CardContent>
          )}
          
          <CardFooter className="flex justify-center pt-2 pb-6">
            <Link
              to="/login"
              className="text-sm flex items-center gap-1 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-3 w-3" />
              Voltar para o login
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
