import { useTestimonials } from '@/hooks/useTestimonials';
import { useAdminDeleteTestimonial } from '@/hooks/useAdminCrud';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Trash2, Star, Check, X } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import type { Testimonial } from '@/types';
import { useState } from 'react';

export function AdminTestimonialsTab() {
  const { data: testimonials, refetch: refetchTestimonials } = trpc.admin.testimonials.list.useQuery();
  const deleteMutation = useAdminDeleteTestimonial();
  const updateMutation = trpc.admin.testimonials.update.useMutation();
  const [approving, setApproving] = useState<number | null>(null);

  // Separar depoimentos pendentes e aprovados
  const pendingTestimonials = testimonials?.filter(t => !t.isActive) || [];
  const approvedTestimonials = testimonials?.filter(t => t.isActive) || [];

  const handleApproveTestimonial = async (testimonialId: number) => {
    try {
      setApproving(testimonialId);
      await updateMutation.mutateAsync({ id: testimonialId, isActive: true });
      toast.success('Depoimento aprovado com sucesso');
      refetchTestimonials();
    } catch (error) {
      toast.error('Erro ao aprovar depoimento');
    } finally {
      setApproving(null);
    }
  };

  const handleRejectTestimonial = async (testimonialId: number) => {
    if (!confirm('Tem certeza que deseja rejeitar este depoimento?')) return;

    try {
      await deleteMutation.mutateAsync(testimonialId);
      toast.success('Depoimento rejeitado com sucesso');
      refetchTestimonials();
    } catch (error) {
      toast.error('Erro ao rejeitar depoimento');
    }
  };

  const handleDeleteTestimonial = async (testimonialId: number) => {
    if (!confirm('Tem certeza que deseja excluir este depoimento?')) return;

    try {
      await deleteMutation.mutateAsync(testimonialId);
      toast.success('Depoimento excluído com sucesso');
      refetchTestimonials();
    } catch (error) {
      toast.error('Erro ao excluir depoimento');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
          Gerenciar Depoimentos
        </h2>
        <p className="text-muted-foreground mb-6">
          Os clientes podem enviar depoimentos através da página pública de depoimentos. Aqui você pode revisar, aprovar e deletar depoimentos.
        </p>
      </div>

      {testimonials && testimonials.length > 0 ? (
        <Tabs defaultValue="pending" className="w-full">
          <TabsList>
            <TabsTrigger value="pending">
              Pendentes ({pendingTestimonials.length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Aprovados ({approvedTestimonials.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-6">
            {pendingTestimonials.length > 0 ? (
              <div className="border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Depoimento</TableHead>
                      <TableHead>Classificação</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingTestimonials.map((testimonial: Testimonial) => (
                      <TableRow key={testimonial.id}>
                        <TableCell className="font-medium">{testimonial.clientName}</TableCell>
                        <TableCell className="max-w-xs truncate">{testimonial.content}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {[...Array(testimonial.rating)].map((_, i) => (
                              <Star key={i} size={16} className="fill-accent text-accent" />
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleApproveTestimonial(testimonial.id)}
                              disabled={approving === testimonial.id}
                              title="Aprovar depoimento"
                            >
                              <Check size={16} />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleRejectTestimonial(testimonial.id)}
                              disabled={deleteMutation.isPending}
                              title="Rejeitar depoimento"
                            >
                              <X size={16} />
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
                <p className="text-muted-foreground">Nenhum depoimento pendente de aprovação.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="approved" className="mt-6">
            {approvedTestimonials.length > 0 ? (
              <div className="border border-border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Depoimento</TableHead>
                      <TableHead>Classificação</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {approvedTestimonials.map((testimonial: Testimonial) => (
                      <TableRow key={testimonial.id}>
                        <TableCell className="font-medium">{testimonial.clientName}</TableCell>
                        <TableCell className="max-w-xs truncate">{testimonial.content}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {[...Array(testimonial.rating)].map((_, i) => (
                              <Star key={i} size={16} className="fill-accent text-accent" />
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteTestimonial(testimonial.id)}
                            disabled={deleteMutation.isPending}
                            title="Deletar depoimento"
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
                <p className="text-muted-foreground">Nenhum depoimento aprovado ainda.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      ) : (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">Nenhum depoimento criado ainda.</p>
        </div>
      )}
    </div>
  );
}
