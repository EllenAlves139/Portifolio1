import { Layout } from '@/components/Layout';
import { useAlbumBySlug } from '@/hooks/useAlbums';
import { usePhotosByAlbum } from '@/hooks/usePhotos';
import { useParams, Link } from 'wouter';
import { PhotoGrid } from '@/components/PhotoGrid';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

export default function AlbumView() {
  const { slug } = useParams<{ slug: string }>();
  const { data: album, isLoading: isLoadingAlbum } = useAlbumBySlug(slug || '');
  const { data: photos, isLoading: isLoadingPhotos } = usePhotosByAlbum(album?.id || 0);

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
          <Link href="/galeria">
            <Button variant="outline">
              <ChevronLeft className="mr-2" size={20} />
              Voltar à Galeria
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-background py-12">
        <div className="container">
          {/* Header */}
          <Link href="/galeria">
            <Button variant="outline" className="mb-8">
              <ChevronLeft className="mr-2" size={20} />
              Voltar à Galeria
            </Button>
          </Link>

          <div className="mb-12">
            <h1 className="text-5xl font-serif font-bold mb-4 text-foreground">
              {album.title}
            </h1>
            {album.subtitle && (
              <p className="text-xl text-muted-foreground mb-4">{album.subtitle}</p>
            )}
            {album.description && (
              <p className="text-lg text-muted-foreground">{album.description}</p>
            )}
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

          {/* Client Access Link */}
          <div className="mt-16 p-8 bg-card rounded-lg border border-border">
            <h2 className="text-2xl font-serif font-bold mb-4 text-foreground">
              Cliente?
            </h2>
            <p className="text-muted-foreground mb-6">
              Se você é cliente e recebeu um código PIN para acessar suas fotos, clique no botão abaixo.
            </p>
            <Link href={`/download/${album.clientSlug}`}>
              <Button>Acessar Meu Álbum Privado</Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
