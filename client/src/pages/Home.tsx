import { Layout } from '@/components/Layout';
import { CarouselHero } from '@/components/CarouselHero';
import { useCarouselPhotos } from '@/hooks/usePhotos';
import { useTestimonials } from '@/hooks/useTestimonials';
import { useNewsletterSubscribe } from '@/hooks/useNewsletter';
import { useState } from 'react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { Link } from 'wouter';

export default function Home() {
  const { data: carouselPhotos, isLoading: isLoadingPhotos } = useCarouselPhotos();
  const { data: testimonials, isLoading: isLoadingTestimonials } = useTestimonials();
  const { data: manifesto } = trpc.settings.getManifesto.useQuery();
  const { data: aboutData } = trpc.settings.getAbout.useQuery();
  const newsletterMutation = useNewsletterSubscribe();
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await newsletterMutation.mutateAsync({ email });
      toast.success('Inscrição realizada com sucesso!');
      setEmail('');
    } catch (error) {
      toast.error('Erro ao se inscrever. Tente novamente.');
    }
  };

  return (
    <Layout>
      {/* Hero Carousel */}
      <CarouselHero />

      {/* Manifesto Artístico */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-foreground">
              {manifesto?.title || 'Manifesto Artístico'}
            </h2>
            <p className="text-lg text-muted-foreground mb-4">
              {manifesto?.content1 || 'Acredito que cada momento é uma obra de arte esperando para ser capturada. Minha missão é registrar a autenticidade, a emoção e a beleza dos seus momentos mais especiais.'}
            </p>
            <p className="text-lg text-muted-foreground">
              {manifesto?.content2 || 'Com uma abordagem romântica e sensível, busco criar imagens que transcendem o tempo, tornando-se heranças visuais para as gerações futuras.'}
            </p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-card">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-stretch">
            <div className="flex items-center justify-center">
              <img
                src={aboutData?.imageUrl || 'https://images.unsplash.com/photo-1606216174052-a76f0e5b6b4f?w=600&h=600&fit=crop'}
                alt="Sobre a fotógrafa"
                className="w-full h-auto rounded-lg shadow-lg object-cover"
              />
            </div>
            <div className="flex flex-col justify-center space-y-6">
              <div>
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
                  {aboutData?.title || 'Sobre Mim'}
                </h2>
                <p className="text-lg text-accent font-semibold leading-relaxed">
                  {aboutData?.subtitle || 'Conheça a história por trás de cada fotografia'}
                </p>
              </div>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {aboutData?.content1 || 'Sou uma fotógrafa apaixonada por capturar momentos autênticos e emocionantes.'}
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {aboutData?.content2 || 'Especializada em fotografia romântica e autoral, trabalho com casamentos, ensaios de família, gestantes e eventos especiais.'}
              </p>
              <div className="pt-4">
                <Link href="/sobre" className="inline-block px-8 py-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors font-semibold">
                  Saiba Mais
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-card">
        <div className="container">
          <h2 className="text-4xl font-serif font-bold mb-12 text-center text-foreground">
            Depoimentos de Clientes
          </h2>
          {isLoadingTestimonials ? (
            <div className="flex items-center justify-center py-12">
              <Spinner />
            </div>
          ) : testimonials && testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((testimonial) => (
                <div key={testimonial.id} className="bg-background p-8 rounded-lg shadow-sm">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} size={16} className="fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    "{testimonial.content}"
                  </p>
                  <p className="font-serif font-bold text-foreground">
                    {testimonial.clientName}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-background rounded-lg border border-border p-12 text-center">
              <p className="text-muted-foreground">
                Nenhum depoimento publicado ainda.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 bg-background">
        <div className="container max-w-2xl">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-serif font-bold mb-4 text-foreground">
              Fique por Dentro
            </h2>
            <p className="text-lg text-muted-foreground">
              Inscreva-se para receber novidades sobre ensaios, promoções e inspirações fotográficas.
            </p>
          </div>
          <form onSubmit={handleNewsletterSubmit} className="flex gap-4">
            <input
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 px-4 py-3 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <Button
              type="submit"
              disabled={newsletterMutation.isPending}
              className="px-8"
            >
              {newsletterMutation.isPending ? 'Inscrevendo...' : 'Inscrever'}
            </Button>
          </form>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-card">
        <div className="container text-center">
          <h2 className="text-4xl font-serif font-bold mb-6 text-foreground">
            Pronto para Capturar Seus Momentos?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Entre em contato conosco para agendar uma sessão e transformar seus momentos especiais em obras de arte.
          </p>
          <Link href="/contato">
            <Button size="lg">
              Agendar Sessão
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
