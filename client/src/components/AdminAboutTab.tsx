import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { Upload, AlertCircle } from 'lucide-react';

interface AboutData {
  title: string;
  subtitle: string;
  imageUrl: string;
  content1: string;
  content2: string;
  content3: string;
}

export function AdminAboutTab() {
  const [about, setAbout] = useState<AboutData>({
    title: 'Sobre Mim',
    subtitle: 'Conheca a historia por tras de cada fotografia',
    imageUrl: 'https://images.unsplash.com/photo-1606216174052-a76f0e5b6b4f?w=600&h=600&fit=crop',
    content1: 'Sou uma fotografa apaixonada por capturar momentos autenticos e emocionantes. Minha jornada comecou com uma simples camera e um grande sonho: transformar instantes em memorias eternas.',
    content2: 'Especializada em fotografia romantica e autoral, trabalho com casamentos, ensaios de familia, gestantes e eventos especiais. Cada sessao e uma oportunidade de contar uma historia unica atraves das minhas lentes.',
    content3: 'Acredito que a fotografia vai alem de capturar imagens. E sobre preservar emocoes, celebrar conexoes e criar legados visuais que transcendem geracoes.',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageError, setImageError] = useState(false);
  const updateMutation = trpc.admin.settings.updateAbout.useMutation();
  const getAbout = trpc.settings.getAbout.useQuery();
  const uploadImageMutation = trpc.admin.photos.upload.useMutation();
  const utils = trpc.useUtils();

  useEffect(() => {
    if (getAbout.data) {
      setAbout(getAbout.data as AboutData);
      setIsLoading(false);
    }
  }, [getAbout.data]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Arquivo muito grande. Maximo 5MB.');
      return;
    }

    setIsUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const base64String = event.target?.result as string;
          const base64Data = base64String.split(',')[1] || base64String;
          
          const result = await uploadImageMutation.mutateAsync({
            albumId: -2, // Negative ID < -1 indicates settings image (About, Manifesto)
            fileName: file.name,
            fileData: base64Data,
            photoName: 'About',
            mimeType: file.type || 'image/jpeg',
          });

          if (result?.url) {
            setImageError(false);
            setAbout(prev => ({ ...prev, imageUrl: result.url }));
            toast.success('Imagem enviada com sucesso!');
          }
        } catch (error) {
          console.error('Upload error:', error);
          toast.error('Erro ao fazer upload da imagem');
        } finally {
          setIsUploadingImage(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Erro ao fazer upload da imagem');
      setIsUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!about.title || !about.subtitle || !about.imageUrl || !about.content1 || !about.content2 || !about.content3) {
      toast.error('Preencha todos os campos');
      return;
    }

    try {
      await updateMutation.mutateAsync(about);
      toast.success('Pagina Sobre atualizada com sucesso');
      await utils.settings.getAbout.invalidate();
    } catch (error) {
      console.error('Save about error:', error);
      toast.error('Erro ao atualizar pagina Sobre');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Carregando...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">
          Editar Pagina Sobre
        </h2>
        <p className="text-muted-foreground">
          Customize o conteudo que aparece na pagina Sobre do site.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Titulo</label>
            <Input
              value={about.title}
              onChange={(e) => setAbout({ ...about, title: e.target.value })}
              placeholder="Ex: Sobre Mim"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Subtitulo</label>
            <Input
              value={about.subtitle}
              onChange={(e) => setAbout({ ...about, subtitle: e.target.value })}
              placeholder="Ex: Conheca a historia por tras de cada fotografia"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Primeiro Paragrafo</label>
            <Textarea
              value={about.content1}
              onChange={(e) => setAbout({ ...about, content1: e.target.value })}
              placeholder="Digite o primeiro paragrafo..."
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Segundo Paragrafo</label>
            <Textarea
              value={about.content2}
              onChange={(e) => setAbout({ ...about, content2: e.target.value })}
              placeholder="Digite o segundo paragrafo..."
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Terceiro Paragrafo</label>
            <Textarea
              value={about.content3}
              onChange={(e) => setAbout({ ...about, content3: e.target.value })}
              placeholder="Digite o terceiro paragrafo..."
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Imagem</label>
            <div className="space-y-3">
              <div className="flex gap-2">
                <label className="flex-1">
                  <div className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted transition-colors">
                    <Upload size={18} />
                    <span className="text-sm font-medium">
                      {isUploadingImage ? 'Enviando...' : 'Selecionar Imagem'}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploadingImage}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="relative">
                <label className="block text-xs font-medium text-muted-foreground mb-1">Ou colar URL:</label>
                <Input
                  value={about.imageUrl}
                  onChange={(e) => setAbout({ ...about, imageUrl: e.target.value })}
                  placeholder="https://exemplo.com/imagem.jpg"
                  type="url"
                />
              </div>
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="w-full"
          >
            {updateMutation.isPending ? 'Salvando...' : 'Salvar Pagina Sobre'}
          </Button>
        </div>

        {/* Preview */}
        <div>
          <h3 className="text-lg font-serif font-bold mb-4 text-foreground">Pre-visualizacao</h3>
          <Card className="p-6 bg-background space-y-4">
            <div>
              <h2 className="text-3xl font-serif font-bold mb-2 text-foreground">
                {about.title}
              </h2>
              <p className="text-muted-foreground">
                {about.subtitle}
              </p>
            </div>
            
            {about.imageUrl && (
              <div className="relative h-64 rounded-lg overflow-hidden bg-muted">
                {!imageError ? (
                  <img
                    src={about.imageUrl.startsWith('http') ? about.imageUrl : `${window.location.origin}${about.imageUrl}`}
                    alt="Sobre"
                    className="w-full h-full object-cover"
                    onError={() => {
                      setImageError(true);
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center flex-col gap-2 bg-muted">
                    <AlertCircle size={32} className="text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Erro ao carregar imagem</p>
                    <p className="text-xs text-muted-foreground">Tente fazer upload novamente</p>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3 text-sm">
              <p className="text-muted-foreground leading-relaxed">
                {about.content1}
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {about.content2}
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {about.content3}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
