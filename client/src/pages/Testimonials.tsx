import { Layout } from '@/components/Layout';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { Star } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import type { Testimonial } from '@/types';

export default function Testimonials() {
  const { data: testimonials, isLoading } = trpc.testimonials.list.useQuery();
  const createMutation = trpc.testimonials.create.useMutation();
  
  const [formData, setFormData] = useState({
    clientName: '',
    email: '',
    content: '',
    rating: 5,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação de campos vazios
    if (!formData.clientName.trim()) {
      toast.error('Por favor, insira seu nome');
      return;
    }

    if (formData.clientName.length < 2) {
      toast.error('Nome deve ter pelo menos 2 caracteres');
      return;
    }

    if (!formData.email.trim()) {
      toast.error('Por favor, insira seu email');
      return;
    }

    // Validação básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Email inválido');
      return;
    }

    if (!formData.content.trim()) {
      toast.error('Por favor, escreva seu depoimento');
      return;
    }

    // Validação de tamanho mínimo
    if (formData.content.length < 10) {
      toast.error('Depoimento deve ter pelo menos 10 caracteres');
      return;
    }

    try {
      await createMutation.mutateAsync(formData);
      toast.success('Depoimento enviado com sucesso! Será revisado em breve.');
      setFormData({ clientName: '', email: '', content: '', rating: 5 });
    } catch (error: any) {
      // Trata erros de validação do tRPC
      if (error?.data?.zodError) {
        const zodErrors = error.data.zodError;
        const firstError = zodErrors[0];
        toast.error(firstError?.message || 'Erro ao enviar depoimento');
      } else {
        const errorMessage = error?.message || 'Erro ao enviar depoimento';
        toast.error(errorMessage);
      }
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-background py-12">
        <div className="container max-w-4xl">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-5xl font-serif font-bold mb-4 text-foreground">
              Depoimentos
            </h1>
            <p className="text-lg text-muted-foreground">
              Compartilhe sua experiência conosco. Seus depoimentos nos ajudam a melhorar e inspiram outros clientes.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-8">
                <h2 className="text-2xl font-serif font-bold mb-6 text-foreground">
                  Deixe seu Depoimento
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Nome</label>
                    <Input
                      placeholder="Seu nome"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      disabled={createMutation.isPending}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <Input
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      disabled={createMutation.isPending}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Classificação</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFormData({ ...formData, rating: star })}
                          className="transition-transform hover:scale-110"
                          disabled={createMutation.isPending}
                        >
                          <Star
                            size={24}
                            className={formData.rating >= star ? 'fill-accent text-accent' : 'text-muted-foreground'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Depoimento</label>
                    <Textarea
                      placeholder="Compartilhe sua experiência..."
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      rows={5}
                      disabled={createMutation.isPending}
                      maxLength={1000}
                    />

                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">
                        {formData.content.length < 10 ? (
                          <span className="text-red-500 font-medium">
                            Mínimo {10 - formData.content.length} caracteres
                          </span>
                        ) : (
                          <span className="text-green-500 font-medium">✓ Válido</span>
                        )}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formData.content.length}/1000
                      </span>
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={createMutation.isPending || formData.content.length < 10}
                    >
                      {createMutation.isPending ? 'Enviando...' : 'Enviar Depoimento'}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>

            {/* Testimonials List */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-serif font-bold mb-6 text-foreground">
                Depoimentos de Clientes
              </h2>
              
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Spinner />
                </div>
              ) : testimonials && testimonials.length > 0 ? (
                <div className="space-y-6">
                  {testimonials.map((testimonial: Testimonial) => (
                    <Card key={testimonial.id} className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-serif font-bold text-foreground">
                            {testimonial.clientName}
                          </h3>
                        </div>
                        <div className="flex gap-1">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} size={16} className="fill-accent text-accent" />
                          ))}
                        </div>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">
                        {testimonial.content}
                      </p>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">
                    Nenhum depoimento publicado ainda. Seja o primeiro a compartilhar sua experiência!
                  </p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
