import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Trash2, Mail, MailOpen } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

export function AdminMessagesTab() {
  const [confirmDialog, setConfirmDialog] = useState<{ type: 'delete' | null; messageId?: number }>({ type: null });
  
  const utils = trpc.useUtils();
  const { data: messages, isLoading } = trpc.admin.contacts.list.useQuery();
  const deleteMessageMutation = trpc.admin.contacts.delete.useMutation();
  const markAsReadMutation = trpc.admin.contacts.markAsRead.useMutation();

  const handleMarkAsRead = async (id: number, isRead: boolean) => {
    try {
      if (!isRead) {
        await markAsReadMutation.mutateAsync(id);
        toast.success('Mensagem marcada como lida');
      }
      await utils.admin.contacts.list.invalidate();
    } catch (error) {
      console.error('Error marking message as read:', error);
      toast.error('Erro ao marcar mensagem como lida');
    }
  };

  const handleDeleteMessage = async (id: number) => {
    setConfirmDialog({ type: 'delete', messageId: id });
  };

  const executeDelete = async () => {
    if (!confirmDialog.messageId) return;
    try {
      await deleteMessageMutation.mutateAsync(confirmDialog.messageId);
      toast.success('Mensagem deletada com sucesso');
      await utils.admin.contacts.list.invalidate();
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Erro ao deletar mensagem');
    } finally {
      setConfirmDialog({ type: null });
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Carregando mensagens...</div>;
  }

  const unreadCount = messages?.filter(m => !m.isRead).length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-foreground">
            Mensagens de Contato
          </h2>
          {unreadCount > 0 && (
            <p className="text-sm text-muted-foreground mt-1">
              {unreadCount} mensagem{unreadCount > 1 ? 's' : ''} não lida{unreadCount > 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      {!messages || messages.length === 0 ? (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">
            Nenhuma mensagem de contato recebida ainda.
          </p>
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Mensagem</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.map((message) => (
                <TableRow key={message.id} className={message.isRead ? '' : 'bg-muted/50'}>
                  <TableCell>
                    {message.isRead ? (
                      <Badge variant="outline" className="gap-1">
                        <MailOpen size={14} />
                        Lida
                      </Badge>
                    ) : (
                      <Badge className="gap-1 bg-blue-600 hover:bg-blue-700">
                        <Mail size={14} />
                        Nova
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{message.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{message.phone}</TableCell>
                  <TableCell className="max-w-xs truncate text-sm">{message.message}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(message.createdAt).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {!message.isRead && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleMarkAsRead(message.id, message.isRead)}
                          disabled={markAsReadMutation.isPending}
                          title="Marcar como lida"
                        >
                          <MailOpen size={16} />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteMessage(message.id)}
                        disabled={deleteMessageMutation.isPending}
                        title="Deletar mensagem"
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
      )}

      {/* Modal de Confirmação - Deletar Mensagem */}
      <AlertDialog open={confirmDialog.type === 'delete'} onOpenChange={(open) => {
        if (!open) setConfirmDialog({ type: null });
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deletar Mensagem</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja deletar esta mensagem? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={executeDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Deletar
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
