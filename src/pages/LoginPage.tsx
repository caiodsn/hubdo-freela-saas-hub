
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { useAppSettings } from '@/contexts/AppSettingsContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { settings } = useAppSettings();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false,
  });

  // Placeholder de erro para demonstração
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, checked, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === 'checkbox' ? checked : value
    }));
    if (loginError) setLoginError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aqui deveria ser chamada a autenticação; por enquanto apenas redireciona
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md pt-10 pb-8 px-6">
        <div className="flex flex-col items-center mb-5">
          {settings.logo_url && (
            <img
              src={settings.logo_url}
              alt="Logo"
              className="h-16 mb-4 object-contain"
              style={{ maxWidth: 180 }}
            />
          )}
          <h1 className="text-2xl font-bold text-center" style={{ color: settings.primary_color }}>
            {settings.login_title || "Bem-vindo ao Painel"}
          </h1>
          <p className="text-gray-600 text-center mt-2">
            {settings.login_subtitle || "Acesse sua conta para continuar"}
          </p>
        </div>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            {loginError && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 mb-2">
                {loginError}
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1 text-gray-700">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                required
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1 text-gray-700">
                Senha
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Digite sua senha"
                required
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={formData.remember}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, remember: checked === true })
                }
              />
              <label htmlFor="remember" className="text-sm">
                Lembrar de mim
              </label>
            </div>

            <Button type="submit" className="w-full">
              Entrar
            </Button>
          </form>
          <div className="flex flex-col items-center mt-6 space-y-1">
            <Link
              to="/forgot-password"
              className="text-sm text-brand-primary hover:underline"
              style={{ color: settings.primary_color }}
            >
              Esqueci minha senha
            </Link>
            <span className="text-gray-400 text-xs">ou</span>
            <Link
              to="/register"
              className="text-sm font-medium hover:underline"
              style={{ color: settings.primary_color }}
            >
              Criar nova conta
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
