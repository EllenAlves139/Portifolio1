import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Trash2, Plus, Edit2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export function AdminServicesTab() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
  });

  const servicesQuery = trpc.services.list.useQuery();
  const createMutation = trpc.admin.services.create.useMutation();
  const updateMutation = trpc.admin.services.update.useMutation();
  const deleteMutation = trpc.admin.services.delete.useMutation();
  const utils = trpc.useUtils();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.duration) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          name: formData.name,
          description: formData.description || undefined,
          price: formData.price,
          duration: parseInt(formData.duration),
          isActive: true,
        });
        toast.success('Serviço atualizado com sucesso!');
      } else {
        await createMutation.mutateAsync({
          name: formData.name,
          description: formData.description || undefined,
          price: formData.price,
          duration: parseInt(formData.duration),
        });
        toast.success('Serviço criado com sucesso!');
      }

      await utils.services.list.invalidate();
      setFormData({ name: '', description: '', price: '', duration: '' });
      setEditingId(null);
      setIsOpen(false);
    } catch (error) {
      toast.error('Erro ao salvar serviço');
    }
  };

  const handleEdit = (service: any) => {
    setEditingId(service.id);
    setFormData({
      name: service.name,
      description: service.description || '',
      price: service.price,
      duration: service.duration.toString(),
    });
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Tem certeza que deseja deletar este serviço?')) {
      try {
        await deleteMutation.mutateAsync(id);
        await utils.services.list.invalidate();
        toast.success('Serviço deletado com sucesso!');
      } catch (error) {
        toast.error('Erro ao deletar serviço');
      }
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setFormData({ name: '', description: '', price: '', duration: '' });
      setEditingId(null);
    }
    setIsOpen(open);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Gerenciar Serviços</h2>
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Novo Serviço
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingId ? 'Editar Serviço' : 'Novo Serviço'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nome do Serviço *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Ex: Sessão de Retratos"
                />
              </div>
              <div>
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Descreva o serviço..."
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Preço (R$) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label htmlFor="duration">Duração (minutos) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({ ...formData, duration: e.target.value })
                    }
                    placeholder="60"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                {editingId ? 'Atualizar' : 'Criar'} Serviço
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {servicesQuery.isLoading ? (
        <p className="text-center text-muted-foreground">Carregando serviços...</p>
      ) : servicesQuery.data && servicesQuery.data.length > 0 ? (
        <div className="grid gap-4">
          {servicesQuery.data.map((service: any) => (
            <Card key={service.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{service.name}</h3>
                  {service.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {service.description}
                    </p>
                  )}
                  <div className="flex gap-4 mt-3 text-sm">
                    <span className="font-medium">
                      R$ {parseFloat(service.price).toFixed(2)}
                    </span>
                    <span className="text-muted-foreground">
                      {service.duration} min
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(service)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(service.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">Nenhum serviço criado ainda</p>
        </Card>
      )}
    </div>
  );
}
