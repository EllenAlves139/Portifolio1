import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { Spinner } from '@/components/ui/spinner';
import { ArrowLeft, Image as ImageIcon, User, Settings } from 'lucide-react';

export default function ClientDashboard() {
  const [, navigate] = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('fotos');

  const { data: client } = trpc.clients.me.useQuery();
  const { data: photos = [] } = trpc.clients.photos.myPhotos.useQuery();
  const logoutMutation = trpc.clients.logout.useMutation();

  useEffect(() => {
    // Se não há cliente autenticado, redirecionar para login
    if (client === null) {
      navigate('/client-login');
    } else if (client !== undefined) {
      setIsLoading(false);
    }
  }, [client, navigate]);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      toast.success('Logout realizado com sucesso');
      navigate('/');
    } catch (error: any) {
      toast.error('Erro ao fazer logout');
    }
  };

  const handleBackToLogin = () => {
    navigate('/client-login');
  };

  if (isLoading || !client) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Bem-vindo, {client.name}!</h1>
              <p className="text-sm text-slate-600">Sua galeria privada de fotos</p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleBackToLogin}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
              >
                {logoutMutation.isPending ? 'Saindo...' : 'Sair'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="fotos" className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              Minhas Fotos
            </TabsTrigger>
            <TabsTrigger value="informacoes" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Informações
            </TabsTrigger>
            <TabsTrigger value="configuracoes" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configurações
            </TabsTrigger>
          </TabsList>

          {/* Aba: Minhas Fotos */}
          <TabsContent value="fotos">
            <Card>
              <CardHeader>
                <CardTitle>Minhas Fotos</CardTitle>
                <CardDescription>
                  Galeria privada com suas fotos
                </CardDescription>
              </CardHeader>
              <CardContent>
                {photos.length === 0 ? (
                  <div className="text-center py-12">
                    <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600">Você ainda não tem fotos associadas à sua conta.</p>
                    <p className="text-sm text-slate-500 mt-2">Entre em contato conosco para adicionar suas fotos.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {photos.map((photo) => (
                      <div key={photo.id} className="relative group overflow-hidden rounded-lg bg-slate-200 aspect-square">
                        <img
                          src={photo.url}
                          alt={photo.alt || 'Foto'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba: Informações */}
          <TabsContent value="informacoes">
            <Card>
              <CardHeader>
                <CardTitle>Informações da Conta</CardTitle>
                <CardDescription>
                  Seus dados pessoais
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-2">Nome Completo</label>
                  <p className="text-slate-900 bg-slate-50 p-3 rounded-lg">{client.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-2">Email</label>
                  <p className="text-slate-900 bg-slate-50 p-3 rounded-lg">{client.email}</p>
                </div>
                {client.phone && (
                  <div>
                    <label className="text-sm font-medium text-slate-700 block mb-2">Telefone</label>
                    <p className="text-slate-900 bg-slate-50 p-3 rounded-lg">{client.phone}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Aba: Configurações */}
          <TabsContent value="configuracoes">
            <Card>
              <CardHeader>
                <CardTitle>Configurações</CardTitle>
                <CardDescription>
                  Gerenciar suas preferências
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <p className="text-slate-600 mb-4">Opções de configuração disponíveis em breve.</p>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                  >
                    {logoutMutation.isPending ? 'Saindo...' : 'Fazer Logout'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
