import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { ArrowLeft } from 'lucide-react';

export default function ClientLogin() {
  const [, navigate] = useLocation();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const utils = trpc.useUtils();
  const loginMutation = trpc.clients.login.useMutation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação básica
    if (!formData.email.trim()) {
      toast.error('Email é obrigatório');
      return;
    }
    if (!formData.password) {
      toast.error('Senha é obrigatória');
      return;
    }

    setIsLoading(true);
    try {
      await loginMutation.mutateAsync({
        email: formData.email,
        password: formData.password,
      });
      
      toast.success('Login realizado com sucesso!');
      
      // Invalidar cache de cliente para forçar atualização
      await utils.clients.me.invalidate();
      
      // Redirecionar imediatamente para o dashboard
      navigate('/client-dashboard');
    } catch (error: any) {
      const message = error?.message || 'Erro ao fazer login';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login de Cliente</CardTitle>
          <CardDescription>
            Acesse sua galeria privada de fotos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">
                Email
              </label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="seu@email.com"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">
                Senha
              </label>
              <Input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Sua senha"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>

            <div className="text-center text-sm text-slate-600 space-y-3">
              <div>
                Não tem conta?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/client-register')}
                  className="text-rose-600 hover:text-rose-700 font-medium"
                >
                  Registre-se aqui
                </button>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="text-slate-500 hover:text-slate-700 text-xs flex items-center justify-center gap-1 w-full"
                >
                  <ArrowLeft className="w-3 h-3" />
                  Voltar ao Início
                </button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
