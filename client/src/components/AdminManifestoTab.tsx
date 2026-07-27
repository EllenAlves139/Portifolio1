import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

interface ManifestoData {
  title: string;
  content1: string;
  content2: string;
}

export function AdminManifestoTab() {
  const [manifesto, setManifesto] = useState<ManifestoData>({
    title: 'Manifesto Artístico',
    content1: 'Acredito que cada momento é uma obra de arte esperando para ser capturada. Minha missão é registrar a autenticidade, a emoção e a beleza dos seus momentos mais especiais.',
    content2: 'Com uma abordagem romântica e sensível, busco criar imagens que transcendem o tempo, tornando-se heranças visuais para as gerações futuras.',
  });
  const [isLoading, setIsLoading] = useState(true);
  const updateMutation = trpc.admin.settings.updateManifesto.useMutation();
  const getManifesto = trpc.settings.getManifesto.useQuery();
  const utils = trpc.useUtils();

  useEffect(() => {
    if (getManifesto.data) {
      setManifesto(getManifesto.data as ManifestoData);
      setIsLoading(false);
    }
  }, [getManifesto.data]);

  const handleSave = async () => {
    if (!manifesto.title || !manifesto.content1 || !manifesto.content2) {
      toast.error('Preencha todos os campos');
      return;
    }

    try {
      await updateMutation.mutateAsync(manifesto);
      toast.success('Manifesto atualizado com sucesso');
      // Invalidate settings query to force refetch
      await utils.settings.getManifesto.invalidate();
    } catch (error) {
      console.error('Save manifesto error:', error);
      toast.error('Erro ao atualizar manifesto');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">
          Editar Manifesto Artístico
        </h2>
        <p className="text-muted-foreground">
          Customize o manifesto que aparece na página inicial do site.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Título</label>
            <Input
              value={manifesto.title}
              onChange={(e) => setManifesto({ ...manifesto, title: e.target.value })}
              placeholder="Ex: Manifesto Artístico"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Primeiro Parágrafo</label>
            <Textarea
              value={manifesto.content1}
              onChange={(e) => setManifesto({ ...manifesto, content1: e.target.value })}
              placeholder="Digite o primeiro parágrafo..."
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Segundo Parágrafo</label>
            <Textarea
              value={manifesto.content2}
              onChange={(e) => setManifesto({ ...manifesto, content2: e.target.value })}
              placeholder="Digite o segundo parágrafo..."
              rows={4}
            />
          </div>

          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="w-full"
          >
            {updateMutation.isPending ? 'Salvando...' : 'Salvar Manifesto'}
          </Button>
        </div>

        {/* Preview */}
        <div>
          <h3 className="text-lg font-serif font-bold mb-4 text-foreground">Pré-visualização</h3>
          <Card className="p-6 bg-background">
            <h2 className="text-3xl font-serif font-bold mb-4 text-foreground">
              {manifesto.title}
            </h2>
            <p className="text-muted-foreground mb-4 leading-relaxed">
              {manifesto.content1}
            </p>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              {manifesto.content2}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
