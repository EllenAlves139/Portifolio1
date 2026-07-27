import { useState } from 'react';
import { useAlbums } from '@/hooks/useAlbums';
import { useCategories } from '@/hooks/useCategories';
import { useAdminDeleteAlbum, useAdminRegeneratePin, useAdminCreateAlbum } from '@/hooks/useAdminCrud';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AdminEditAlbumModal } from '@/components/AdminEditAlbumModal';
import { toast } from 'sonner';
import { Plus, Trash2, Copy, RefreshCw, Edit, Upload } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import type { Album } from '@/types';

export function AdminAlbumsTab() {
  const { data: albums, refetch: refetchAlbums } = useAlbums();
  const { data: categories } = useCategories();
  const deleteAlbumMutation = useAdminDeleteAlbum();
  const regeneratePinMutation = useAdminRegeneratePin();
  const createAlbumMutation = useAdminCreateAlbum();
  const uploadPhotoMutation = trpc.admin.photos.upload.useMutation();
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [newAlbum, setNewAlbum] = useState({
    title: '',
    subtitle: '',
    description: '',
    categoryId: 0,
  });

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateAlbum = async () => {
    if (!newAlbum.title.trim()) {
      toast.error('Por favor, preencha o título do álbum');
      return;
    }

    if (!coverFile) {
      toast.error('Por favor, selecione uma imagem para a capa');
      return;
    }

    if (newAlbum.categoryId === 0) {
      toast.error('Por favor, selecione uma categoria');
      return;
    }

    setIsUploading(true);
    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const base64 = (reader.result as string).split(',')[1] || '';
          
          // Upload cover image to Supabase via tRPC
          // Use albumId: -1 to indicate this is a cover image (not a carousel or album photo)
          const uploadResult = await uploadPhotoMutation.mutateAsync({
            albumId: -1, // Negative ID indicates cover image, won't be saved to photos table
            fileName: coverFile.name,
            fileData: base64,
            photoName: `${newAlbum.title}-cover`,
          });

          if (!uploadResult.success || !uploadResult.url) {
            throw new Error('Upload da capa falhou');
          }

          // Create album with uploaded cover URL
          await createAlbumMutation.mutateAsync({
            title: newAlbum.title,
            subtitle: newAlbum.subtitle,
            description: newAlbum.description,
            coverUrl: uploadResult.url,
            categoryId: newAlbum.categoryId,
            isFeatured: false,
          });

          toast.success('Álbum criado com sucesso');
          setNewAlbum({
            title: '',
            subtitle: '',
            description: '',
            categoryId: 0,
          });
          setCoverFile(null);
          setCoverPreview(null);
          setIsCreateDialogOpen(false);
          refetchAlbums();
        } catch (error) {
          console.error('Upload error:', error);
          toast.error('Erro ao criar álbum');
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(coverFile);
    } catch (error) {
      console.error('File processing error:', error);
      toast.error('Erro ao processar arquivo');
      setIsUploading(false);
    }
  };

  const handleDeleteAlbum = async (albumId: number) => {
    if (!confirm('Tem certeza que deseja excluir este álbum?')) return;

    try {
      await deleteAlbumMutation.mutateAsync(albumId);
      toast.success('Álbum excluído com sucesso');
      refetchAlbums();
    } catch (error) {
      toast.error('Erro ao excluir álbum');
    }
  };

  const handleRegeneratePin = async (albumId: number) => {
    try {
      const result = await regeneratePinMutation.mutateAsync(albumId);
      toast.success(`Novo PIN: ${result.newPin}`);
      refetchAlbums();
    } catch (error) {
      toast.error('Erro ao regenerar PIN');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado para a área de transferência');
  };

  const handleEditAlbum = (album: Album) => {
    setEditingAlbum(album);
    setIsEditModalOpen(true);
  };

  const getCategoryName = (categoryId: number) => {
    return categories?.find((c) => c.id === categoryId)?.name || 'Sem categoria';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold text-foreground">
          Gerenciar Álbuns
        </h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus size={18} />
              Novo Álbum
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Criar Novo Álbum</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Título do álbum"
                value={newAlbum.title}
                onChange={(e) => setNewAlbum({ ...newAlbum, title: e.target.value })}
                disabled={isUploading}
              />
              <Input
                placeholder="Subtítulo"
                value={newAlbum.subtitle}
                onChange={(e) => setNewAlbum({ ...newAlbum, subtitle: e.target.value })}
                disabled={isUploading}
              />
              <Input
                placeholder="Descrição"
                value={newAlbum.description}
                onChange={(e) => setNewAlbum({ ...newAlbum, description: e.target.value })}
                disabled={isUploading}
              />
              
              {/* Cover Image Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Imagem da Capa
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverChange}
                    className="hidden"
                    id="cover-upload"
                    disabled={isUploading}
                  />
                  <label
                    htmlFor="cover-upload"
                    className="flex items-center justify-center gap-2 w-full px-3 py-2 border-2 border-dashed border-border rounded-md cursor-pointer hover:border-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload size={18} />
                    <span className="text-sm text-muted-foreground">
                      {coverFile ? coverFile.name : 'Selecione uma imagem'}
                    </span>
                  </label>
                </div>
                
                {coverPreview && (
                  <div className="mt-2">
                    <img
                      src={coverPreview}
                      alt="Preview da capa"
                      className="w-full h-32 object-cover rounded-md"
                    />
                  </div>
                )}
              </div>

              <select
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground disabled:opacity-50"
                value={newAlbum.categoryId}
                onChange={(e) => setNewAlbum({ ...newAlbum, categoryId: parseInt(e.target.value) })}
                disabled={isUploading}
              >
                <option value={0}>Selecione uma categoria</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <Button 
                className="w-full" 
                onClick={handleCreateAlbum}
                disabled={isUploading || createAlbumMutation.isPending}
              >
                {isUploading || createAlbumMutation.isPending ? 'Criando...' : 'Criar Álbum'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {albums && albums.length > 0 ? (
        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Capa</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>PIN</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {albums.map((album: Album) => (
                <TableRow key={album.id}>
                  <TableCell>
                    {album.coverUrl ? (
                      <img
                        src={album.coverUrl}
                        alt={album.title}
                        className="w-12 h-12 object-cover rounded"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">
                        Sem capa
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{album.title}</TableCell>
                  <TableCell>{getCategoryName(album.categoryId)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <code className="bg-muted px-2 py-1 rounded text-sm">{album.pin}</code>
                      <button
                        onClick={() => copyToClipboard(album.pin)}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditAlbum(album)}
                      >
                        <Edit size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRegeneratePin(album.id)}
                        disabled={regeneratePinMutation.isPending}
                      >
                        <RefreshCw size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteAlbum(album.id)}
                        disabled={deleteAlbumMutation.isPending}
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
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">Nenhum álbum criado ainda.</p>
        </div>
      )}

      <AdminEditAlbumModal
        album={editingAlbum}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingAlbum(null);
        }}
        onSuccess={() => {
          refetchAlbums();
          setIsEditModalOpen(false);
          setEditingAlbum(null);
        }}
      />
    </div>
  );
}
