import { useState } from 'react';
import { useCategories } from '@/hooks/useCategories';
import { useAdminCreateCategory, useAdminDeleteCategory } from '@/hooks/useAdminCrud';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import type { Category } from '@/types';

export function AdminCategoriesTab() {
  const { data: categories, refetch: refetchCategories } = useCategories();
  const createMutation = useAdminCreateCategory();
  const deleteMutation = useAdminDeleteCategory();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
  });

  const handleCreateCategory = async () => {
    if (!newCategory.name) {
      toast.error('Preencha o nome da categoria');
      return;
    }

    try {
      await createMutation.mutateAsync(newCategory);
      toast.success('Categoria criada com sucesso');
      setNewCategory({ name: '', description: '' });
      setIsCreateDialogOpen(false);
      refetchCategories();
    } catch (error) {
      toast.error('Erro ao criar categoria');
    }
  };

  const handleDeleteCategory = async (categoryId: number) => {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;

    try {
      await deleteMutation.mutateAsync(categoryId);
      toast.success('Categoria excluída com sucesso');
      refetchCategories();
    } catch (error) {
      toast.error('Erro ao excluir categoria');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-serif font-bold text-foreground">
          Gerenciar Categorias
        </h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus size={18} />
              Nova Categoria
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Nova Categoria</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Nome da categoria"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              />
              <Input
                placeholder="Descrição (opcional)"
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
              />
              <Button
                onClick={handleCreateCategory}
                disabled={createMutation.isPending}
                className="w-full"
              >
                {createMutation.isPending ? 'Criando...' : 'Criar Categoria'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {categories && categories.length > 0 ? (
        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category: Category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {category.description || '-'}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteCategory(category.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">Nenhuma categoria criada ainda.</p>
        </div>
      )}
    </div>
  );
}
