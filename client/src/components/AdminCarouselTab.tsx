import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Edit2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { Spinner } from '@/components/ui/spinner';

export function AdminCarouselTab() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [photoAlt, setPhotoAlt] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: photos, isLoading, refetch } = trpc.photos.carousel.useQuery();
  const uploadMutation = trpc.admin.photos.upload.useMutation();
  const updateMutation = trpc.admin.photos.update.useMutation();
  const deleteMutation = trpc.admin.photos.delete.useMutation();
  const utils = trpc.useUtils();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !photoName) {
      toast.error('Selecione uma foto e digite um nome');
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64String = event.target?.result as string;
        const base64Data = base64String.split(',')[1] || base64String;
        
        await uploadMutation.mutateAsync({
          albumId: 0,
          fileName: selectedFile.name,
          fileData: base64Data,
          photoName: photoName,
        });

        toast.success('Foto adicionada ao carrossel!');
        setSelectedFile(null);
        setPhotoName('');
        setPhotoAlt('');
        setIsOpen(false);
        await utils.photos.carousel.invalidate();
        refetch();
      };
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      toast.error('Erro ao adicionar foto');
      console.error(error);
    }
  };

  const handleEdit = (photo: any) => {
    setEditingId(photo.id);
    setPhotoName(photo.name ?? '');
    setPhotoAlt(photo.alt ?? '');
    setIsEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingId || !photoName) {
      toast.error('Nome é obrigatório');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: editingId,
        name: photoName,
        alt: photoAlt,
      });

      toast.success('Foto atualizada com sucesso!');
      setEditingId(null);
      setPhotoName('');
      setPhotoAlt('');
      setIsEditOpen(false);
      await utils.photos.carousel.invalidate();
      refetch();
    } catch (error) {
      toast.error('Erro ao atualizar foto');
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Foto removida do carrossel');
      await utils.photos.carousel.invalidate();
      refetch();
      setDeleteId(null);
    } catch (error) {
      toast.error('Erro ao remover foto');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-serif font-bold">Gerenciar Carrossel</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus size={16} />
              Adicionar Foto
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adicionar Foto ao Carrossel</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Selecionar Foto</label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="mt-2"
                />
                {selectedFile && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Arquivo: {selectedFile.name}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium">Nome da Foto</label>
                <Input
                  value={photoName}
                  onChange={(e) => setPhotoName(e.target.value)}
                  placeholder="Ex: Foto Destaque 1"
                  className="mt-2"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Descrição (Alt)</label>
                <Input
                  value={photoAlt}
                  onChange={(e) => setPhotoAlt(e.target.value)}
                  placeholder="Descrição da foto para acessibilidade"
                  className="mt-2"
                />
              </div>
              <Button
                onClick={handleUpload}
                disabled={uploadMutation.isPending}
                className="w-full"
              >
                {uploadMutation.isPending ? 'Enviando...' : 'Publicar Foto'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Foto do Carrossel</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Nome da Foto</label>
              <Input
                value={photoName}
                onChange={(e) => setPhotoName(e.target.value)}
                placeholder="Ex: Foto Destaque 1"
                className="mt-2"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Descrição (Alt)</label>
              <Input
                value={photoAlt}
                onChange={(e) => setPhotoAlt(e.target.value)}
                placeholder="Descrição da foto para acessibilidade"
                className="mt-2"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditOpen(false);
                  setEditingId(null);
                  setPhotoName('');
                  setPhotoAlt('');
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveEdit}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {photos && photos.length > 0 ? (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {photos.map((photo) => (
                <TableRow key={photo.id}>
                  <TableCell className="font-medium">{photo.name}</TableCell>
                  <TableCell className="text-muted-foreground">{photo.alt || '-'}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(photo)}
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleteId(photo.id)}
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
        <div className="text-center py-8 text-muted-foreground">
          Nenhuma foto no carrossel. Adicione uma para começar!
        </div>
      )}

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Remover Foto do Carrossel?</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja remover esta foto do carrossel? Esta ação não pode ser desfeita.
          </AlertDialogDescription>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remover
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
