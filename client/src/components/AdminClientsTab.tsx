import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Eye, Check, X } from 'lucide-react';

export function AdminClientsTab() {
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [selectedPhotos, setSelectedPhotos] = useState<Set<number>>(new Set());

  const clientsQuery = trpc.admin.clients.list.useQuery();
  const photosQuery = trpc.admin.clients.photosByClient.useQuery(selectedClientId || 0, {
    enabled: selectedClientId !== null,
  });
  const authorizePhotoMutation = trpc.admin.clients.authorizePhoto.useMutation();
  const utils = trpc.useUtils();

  const handleAuthorizePhoto = async (photoId: number, isAuthorized: boolean) => {
    try {
      await authorizePhotoMutation.mutateAsync({ photoId, isAuthorized });
      toast.success(isAuthorized ? 'Foto autorizada para publicação!' : 'Foto removida da publicação!');
      await utils.admin.clients.photosByClient.invalidate(selectedClientId || 0);
    } catch (error: any) {
      toast.error(error?.message || 'Erro ao autorizar foto');
    }
  };

  const handleAuthorizeSelected = async () => {
    const photoIds = Array.from(selectedPhotos);
    for (const photoId of photoIds) {
      await handleAuthorizePhoto(photoId, true);
    }
    setSelectedPhotos(new Set());
  };

  const handleRemoveSelected = async () => {
    const photoIds = Array.from(selectedPhotos);
    for (const photoId of photoIds) {
      await handleAuthorizePhoto(photoId, false);
    }
    setSelectedPhotos(new Set());
  };

  const togglePhotoSelection = (photoId: number) => {
    const newSelected = new Set(selectedPhotos);
    if (newSelected.has(photoId)) {
      newSelected.delete(photoId);
    } else {
      newSelected.add(photoId);
    }
    setSelectedPhotos(newSelected);
  };

  if (clientsQuery.isLoading) {
    return <div className="p-4">Carregando clientes...</div>;
  }

  if (clientsQuery.isError) {
    return <div className="p-4 text-red-600">Erro ao carregar clientes</div>;
  }

  const clients = clientsQuery.data || [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.map((client) => (
          <div
            key={client.id}
            className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition"
          >
            <h3 className="font-semibold text-slate-900">{client.name}</h3>
            <p className="text-sm text-slate-600">{client.email}</p>
            {client.phone && (
              <p className="text-sm text-slate-600">{client.phone}</p>
            )}
            <Button
              size="sm"
              className="mt-4 w-full"
              onClick={() => setSelectedClientId(client.id)}
            >
              <Eye className="w-4 h-4 mr-2" />
              Ver Fotos
            </Button>
          </div>
        ))}
      </div>

      {/* Modal de Fotos do Cliente */}
      <Dialog open={selectedClientId !== null} onOpenChange={(open) => {
        if (!open) {
          setSelectedClientId(null);
          setSelectedPhotos(new Set());
        }
      }}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              Fotos de {clients.find(c => c.id === selectedClientId)?.name}
            </DialogTitle>
          </DialogHeader>

          {photosQuery.isLoading && (
            <div className="p-4">Carregando fotos...</div>
          )}

          {photosQuery.isError && (
            <div className="p-4 text-red-600">Erro ao carregar fotos</div>
          )}

          {photosQuery.data && photosQuery.data.length === 0 && (
            <div className="p-4 text-center text-slate-600">
              Este cliente ainda não tem fotos
            </div>
          )}

          {photosQuery.data && photosQuery.data.length > 0 && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {photosQuery.data.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative group cursor-pointer"
                    onClick={() => togglePhotoSelection(photo.id)}
                  >
                    <img
                      src={photo.url}
                      alt="Foto"
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition rounded-lg flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={selectedPhotos.has(photo.id)}
                        onChange={() => togglePhotoSelection(photo.id)}
                        className="w-6 h-6"
                      />
                    </div>
                    <Badge
                      className="absolute top-2 right-2"
                      variant={photo.isAuthorized ? 'default' : 'secondary'}
                    >
                      {photo.isAuthorized ? 'Autorizada' : 'Não Autorizada'}
                    </Badge>
                  </div>
                ))}
              </div>

              {selectedPhotos.size > 0 && (
                <div className="flex gap-2 mt-4">
                  <Button
                    onClick={handleAuthorizeSelected}
                    className="flex-1"
                    disabled={authorizePhotoMutation.isPending}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Publicar Selecionadas ({selectedPhotos.size})
                  </Button>
                  <Button
                    onClick={handleRemoveSelected}
                    variant="destructive"
                    className="flex-1"
                    disabled={authorizePhotoMutation.isPending}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Remover da Publicação ({selectedPhotos.size})
                  </Button>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
