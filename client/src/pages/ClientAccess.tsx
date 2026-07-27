import { Layout } from '@/components/Layout';
import { useAlbumByClientSlug } from '@/hooks/useAlbums';
import { usePhotosByAlbum } from '@/hooks/usePhotos';
import { useParams } from 'wouter';
import { PhotoGrid } from '@/components/PhotoGrid';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { toast } from 'sonner';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Download } from 'lucide-react';

export default function ClientAccess() {
  const { clientSlug } = useParams<{ clientSlug: string }>();
  const { data: album, isLoading: isLoadingAlbum } = useAlbumByClientSlug(clientSlug || '');
  const { data: photos, isLoading: isLoadingPhotos } = usePhotosByAlbum(album?.id || 0);
  
  const [pin, setPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === album?.pin) {
      setIsUnlocked(true);
      toast.success('Acesso concedido!');
    } else {
      toast.error('PIN incorreto. Tente novamente.');
      setPin('');
    }
  };

  const downloadAlbumZip = async () => {
    if (!photos || photos.length === 0) {
      toast.error('Nenhuma foto disponível para download');
      return;
    }

    setIsDownloading(true);
    try {
      const zip = new JSZip();
      
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const response = await fetch(photo.url);
        const blob = await response.blob();
        const filename = photo.name || `foto-${i + 1}.jpg`;
        zip.file(filename, blob);
      }

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${album?.title || 'album'}.zip`);
      toast.success('Álbum baixado com sucesso!');
    } catch (error) {
      console.error('Erro ao baixar álbum:', error);
      toast.error('Erro ao baixar o álbum. Tente novamente.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoadingAlbum) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Spinner />
        </div>
      </Layout>
    );
  }

  if (!album) {
    return (
      <Layout>
        <div className="container py-20">
          <h1 className="text-3xl font-serif font-bold mb-4">Álbum não encontrado</h1>
          <p className="text-muted-foreground">
            O link que você acessou não é válido ou expirou.
          </p>
        </div>
      </Layout>
    );
  }

  if (!isUnlocked) {
    return (
      <Layout>
        <div className="min-h-screen bg-background flex items-center justify-center py-12">
          <div className="container max-w-md">
            <div className="bg-card p-8 rounded-lg border border-border shadow-lg">
              <h1 className="text-3xl font-serif font-bold mb-2 text-foreground">
                {album.title}
              </h1>
              {album.subtitle && (
                <p className="text-muted-foreground mb-6">{album.subtitle}</p>
              )}
              
              <p className="text-muted-foreground mb-6">
                Digite o PIN de 4 dígitos fornecido para acessar suas fotos.
              </p>

              <form onSubmit={handlePinSubmit} className="space-y-4">
                <Input
                  type="text"
                  placeholder="0000"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.slice(0, 4))}
                  maxLength={4}
                  inputMode="numeric"
                  className="text-center text-2xl tracking-widest"
                  autoFocus
                />
                <Button type="submit" className="w-full">
                  Desbloquear
                </Button>
              </form>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background py-12">
        <div className="container">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-5xl font-serif font-bold mb-4 text-foreground">
              {album.title}
            </h1>
            {album.subtitle && (
              <p className="text-xl text-muted-foreground mb-4">{album.subtitle}</p>
            )}
            
            {/* Download Button */}
            <Button
              onClick={downloadAlbumZip}
              disabled={isDownloading || !photos || photos.length === 0}
              className="mb-8"
            >
              <Download className="mr-2" size={20} />
              {isDownloading ? 'Baixando...' : 'Baixar Álbum Completo'}
            </Button>
          </div>

          {/* Photos Grid */}
          {isLoadingPhotos ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : photos && photos.length > 0 ? (
            <PhotoGrid photos={photos} columns={3} />
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                Nenhuma foto disponível neste álbum.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
