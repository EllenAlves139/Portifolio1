import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Trash2, Upload, ArrowUp, ArrowDown, Loader2, X } from 'lucide-react';
import type { Album, Photo } from '@/types';
import { trpc } from '@/lib/trpc';

interface AdminEditAlbumModalProps {
  album: Album | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AdminEditAlbumModal({ album, isOpen, onClose, onSuccess }: AdminEditAlbumModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<Set<number>>(new Set());
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});

  const utils = trpc.useUtils();
  const deletePhotoMutation = trpc.admin.photos.delete.useMutation();
  const deleteSelectedMutation = trpc.admin.photos.deleteMany.useMutation();
  const createPhotoMutation = trpc.admin.photos.create.useMutation();
  const updatePhotoMutation = trpc.admin.photos.update.useMutation();
  const uploadPhotoMutation = trpc.admin.photos.upload.useMutation();

  // Load photos when modal opens
  const { data: albumPhotos, refetch: refetchPhotos } = trpc.photos.byAlbum.useQuery(
    album?.id || 0,
    { enabled: isOpen && !!album?.id }
  );

  // Reset selected photos when modal closes
  const handleModalOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedPhotos(new Set());
      setSelectedFiles([]);
      setUploadProgress({});
      if (fileInputRef.current) fileInputRef.current.value = '';
      onClose();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      setSelectedFiles(Array.from(files));
    }
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleUploadPhotos = async () => {
    if (selectedFiles.length === 0 || !album) {
      toast.error('Selecione pelo menos uma foto');
      return;
    }

    try {
      const uploadPromises = selectedFiles.map(async (file, index) => {
        return new Promise<void>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = async (e) => {
            try {
              const base64 = (e.target?.result as string).split(',')[1] || '';
              
              // Update progress
              setUploadProgress(prev => ({
                ...prev,
                [file.name]: 50
              }));

              // Upload to Supabase via tRPC
              const uploadResult = await uploadPhotoMutation.mutateAsync({
                albumId: album.id,
                fileName: file.name,
                fileData: base64,
                photoName: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
              });

              if (!uploadResult.success || !uploadResult.url) {
                throw new Error('Upload failed');
              }

              // Photo is already created by the upload mutation, no need to create again
              // Update progress to 100%
              setUploadProgress(prev => ({
                ...prev,
                [file.name]: 100
              }));

              resolve();
            } catch (error) {
              console.error('Upload error:', error);
              reject(error);
            }
          };
          reader.readAsDataURL(file);
        });
      });

      await Promise.all(uploadPromises);

      toast.success(`${selectedFiles.length} foto${selectedFiles.length > 1 ? 's' : ''} adicionada${selectedFiles.length > 1 ? 's' : ''} com sucesso`);
      setSelectedFiles([]);
      setUploadProgress({});
      if (fileInputRef.current) fileInputRef.current.value = '';
      
      // Invalidate both admin and public photo queries
      await utils.photos.byAlbum.invalidate(album.id);
      await refetchPhotos();
      
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('File processing error:', error);
      toast.error('Erro ao adicionar fotos');
      setUploadProgress({});
    }
  };

  const handleSelectPhoto = (photoId: number) => {
    const newSelected = new Set(selectedPhotos);
    if (newSelected.has(photoId)) {
      newSelected.delete(photoId);
    } else {
      newSelected.add(photoId);
    }
    setSelectedPhotos(newSelected);
  };

  const handleSelectAll = () => {
    if (!albumPhotos) return;
    
    if (selectedPhotos.size === albumPhotos.length) {
      // Deselect all
      setSelectedPhotos(new Set());
    } else {
      // Select all
      const allIds = new Set(albumPhotos.map((p: Photo) => p.id));
      setSelectedPhotos(allIds);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedPhotos.size === 0) {
      toast.error('Selecione pelo menos uma foto');
      return;
    }

    const count = selectedPhotos.size;
    if (!confirm(`Tem certeza que deseja excluir ${count} foto${count > 1 ? 's' : ''}?`)) {
      return;
    }

    try {
      // Delete all selected photos in a single batch request
      await deleteSelectedMutation.mutateAsync(Array.from(selectedPhotos));

      toast.success(`${count} foto${count > 1 ? 's' : ''} excluída${count > 1 ? 's' : ''} com sucesso`);
      setSelectedPhotos(new Set());
      
      // Invalidate cache
      await utils.photos.byAlbum.invalidate(album?.id);
      await refetchPhotos();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Erro ao excluir fotos');
    }
  };

  const handleDeletePhoto = async (photoId: number) => {
    if (!confirm('Tem certeza que deseja excluir esta foto?')) return;

    try {
      await deletePhotoMutation.mutateAsync(photoId);
      toast.success('Foto excluída com sucesso');
      
      // Invalidate cache
      await utils.photos.byAlbum.invalidate(album?.id);
      await refetchPhotos();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Erro ao excluir foto');
    }
  };

  const handleDeleteAllPhotos = async () => {
    if (!albumPhotos || albumPhotos.length === 0) return;

    if (!window.confirm(`Tem certeza que deseja apagar todas as ${albumPhotos.length} foto(s) deste album? Esta acao nao pode ser desfeita.`)) {
      return;
    }

    try {
      const photoIds = albumPhotos.map((p: Photo) => p.id);
      await deleteSelectedMutation.mutateAsync(photoIds);
      toast.success('Todas as fotos foram apagadas');
      await utils.photos.byAlbum.invalidate(album?.id);
      await refetchPhotos();
    } catch (error) {
      console.error('Delete all error:', error);
      toast.error('Erro ao apagar fotos');
    }
  };

  const handleMovePhoto = async (photoId: number, direction: 'up' | 'down') => {
    if (!albumPhotos) return;

    const photoIndex = albumPhotos.findIndex((p: Photo) => p.id === photoId);
    if (photoIndex === -1) return;

    const newIndex = direction === 'up' ? photoIndex - 1 : photoIndex + 1;
    if (newIndex < 0 || newIndex >= albumPhotos.length) return;

    try {
      // Update both photos' orderIndex
      const currentPhoto = albumPhotos[photoIndex];
      const swapPhoto = albumPhotos[newIndex];

      await Promise.all([
        updatePhotoMutation.mutateAsync({
          id: currentPhoto.id,
          orderIndex: newIndex,
        }),
        updatePhotoMutation.mutateAsync({
          id: swapPhoto.id,
          orderIndex: photoIndex,
        }),
      ]);

      toast.success('Ordem atualizada');
      
      // Invalidate cache
      await utils.photos.byAlbum.invalidate(album?.id);
      await refetchPhotos();
    } catch (error) {
      console.error('Move error:', error);
      toast.error('Erro ao atualizar ordem');
    }
  };

  const isUploading = uploadPhotoMutation.isPending || createPhotoMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={handleModalOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Álbum: {album?.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add Photos Section */}
          <div className="bg-muted p-4 rounded-lg space-y-4">
            <h3 className="font-semibold text-foreground">Adicionar Múltiplas Fotos</h3>
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                disabled={isUploading}
                className="hidden"
              />
              
              {/* Selected Files Preview */}
              {selectedFiles.length > 0 && (
                <div className="bg-background rounded-lg p-3 space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    {selectedFiles.length} arquivo{selectedFiles.length > 1 ? 's' : ''} selecionado{selectedFiles.length > 1 ? 's' : ''}
                  </p>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground truncate">{file.name}</p>
                          {uploadProgress[file.name] !== undefined && (
                            <div className="w-full bg-border rounded-full h-1 mt-1">
                              <div
                                className="bg-accent h-1 rounded-full transition-all"
                                style={{ width: `${uploadProgress[file.name]}%` }}
                              />
                            </div>
                          )}
                        </div>
                        {uploadProgress[file.name] === undefined && (
                          <button
                            onClick={() => handleRemoveFile(index)}
                            className="ml-2 text-muted-foreground hover:text-foreground transition-colors"
                            disabled={isUploading}
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  variant="outline"
                  className="flex-1"
                >
                  Selecionar Fotos
                </Button>
                <Button
                  onClick={handleUploadPhotos}
                  disabled={isUploading || selectedFiles.length === 0}
                  className="flex-1 gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Upload size={18} />
                      Publicar Fotos ({selectedFiles.length})
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Photos List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Fotos do Álbum</h3>
              <div className="flex gap-2">
                {selectedPhotos.size > 0 && (
                  <>
                    <span className="text-sm text-muted-foreground">
                      {selectedPhotos.size} selecionada{selectedPhotos.size > 1 ? 's' : ''}
                    </span>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={handleDeleteSelected}
                      disabled={deleteSelectedMutation.isPending}
                      className="gap-2"
                    >
                      <Trash2 size={16} />
                      Excluir Selecionadas
                    </Button>
                  </>
                )}
                {(albumPhotos?.length ?? 0) > 0 && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={handleDeleteAllPhotos}
                    disabled={deleteSelectedMutation.isPending}
                    className="gap-2"
                  >
                    <Trash2 size={16} />
                    Apagar Todas
                  </Button>
                )}
              </div>
            </div>

            {albumPhotos && albumPhotos.length > 0 ? (
              <div className="border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedPhotos.size === albumPhotos.length && albumPhotos.length > 0}
                          onChange={handleSelectAll}
                          title="Selecionar todas"
                        />
                      </TableHead>
                      <TableHead>Foto</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Ordem</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {albumPhotos.map((photo: Photo, index: number) => (
                      <TableRow key={photo.id} className={selectedPhotos.has(photo.id) ? 'bg-muted' : ''}>
                        <TableCell className="w-12">
                          <Checkbox
                            checked={selectedPhotos.has(photo.id)}
                            onChange={() => handleSelectPhoto(photo.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <img
                            src={photo.url}
                            alt={photo.name || 'Foto'}
                            className="h-12 w-12 object-cover rounded"
                          />
                        </TableCell>
                        <TableCell className="text-sm">{photo.name}</TableCell>
                        <TableCell className="text-sm">{index + 1}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMovePhoto(photo.id, 'up')}
                              disabled={index === 0 || updatePhotoMutation.isPending}
                              title="Mover para cima"
                            >
                              <ArrowUp size={16} />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMovePhoto(photo.id, 'down')}
                              disabled={index === (albumPhotos?.length ?? 0) - 1 || updatePhotoMutation.isPending}
                              title="Mover para baixo"
                            >
                              <ArrowDown size={16} />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeletePhoto(photo.id)}
                              disabled={deletePhotoMutation.isPending}
                              title="Excluir foto"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="bg-muted p-8 rounded-lg text-center">
                <p className="text-muted-foreground">Nenhuma foto neste álbum ainda</p>
              </div>
            )}
          </div>

          {/* Close Button */}
          <Button onClick={() => handleModalOpenChange(false)} variant="outline" className="w-full">
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
