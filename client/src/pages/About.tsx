import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { Heart, Camera, Sparkles } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export default function About() {
  const { data: aboutData } = trpc.settings.getAbout.useQuery();
  return (
    <Layout>
      <div className="min-h-screen bg-background py-12">
        <div className="container">
          {/* Header */}
          <div className="mb-16 text-center">
            <h1 className="text-5xl font-serif font-bold mb-4 text-foreground">
              {aboutData?.title || 'Sobre Mim'}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {aboutData?.subtitle || 'Conheça a história por trás de cada fotografia'}
            </p>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <img
                src={aboutData?.imageUrl || 'https://images.unsplash.com/photo-1606216174052-a76f0e5b6b4f?w=600&h=600&fit=crop'}
                alt="Sobre a fotógrafa"
                className="w-full rounded-lg shadow-lg"
              />
            </div>
            <div className="space-y-6">
              <p className="text-lg text-muted-foreground leading-relaxed">
                {aboutData?.content1 || 'Sou uma fotógrafa apaixonada por capturar momentos autênticos e emocionantes. Minha jornada começou com uma simples câmera e um grande sonho: transformar instantes em memórias eternas.'}
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {aboutData?.content2 || 'Especializada em fotografia romântica e autoral, trabalho com casamentos, ensaios de família, gestantes e eventos especiais. Cada sessão é uma oportunidade de contar uma história única através das minhas lentes.'}
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {aboutData?.content3 || 'Acredito que a fotografia vai além de capturar imagens. É sobre preservar emoções, celebrar conexões e criar legados visuais que transcendem gerações.'}
              </p>
            </div>
          </div>

          {/* Values */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="bg-card p-8 rounded-lg border border-border text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-full mb-4">
                <Heart className="text-accent" size={32} />
              </div>
              <h3 className="font-serif text-xl font-bold mb-3 text-foreground">
                Paixão
              </h3>
              <p className="text-muted-foreground">
                Cada projeto é feito com amor e dedicação, buscando capturar a essência de cada momento.
              </p>
            </div>

            <div className="bg-card p-8 rounded-lg border border-border text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-full mb-4">
                <Camera className="text-accent" size={32} />
              </div>
              <h3 className="font-serif text-xl font-bold mb-3 text-foreground">
                Profissionalismo
              </h3>
              <p className="text-muted-foreground">
                Técnica apurada e experiência garantem resultados de qualidade excepcional.
              </p>
            </div>

            <div className="bg-card p-8 rounded-lg border border-border text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-full mb-4">
                <Sparkles className="text-accent" size={32} />
              </div>
              <h3 className="font-serif text-xl font-bold mb-3 text-foreground">
                Criatividade
              </h3>
              <p className="text-muted-foreground">
                Cada sessão é única, com composições e perspectivas que refletem meu estilo artístico.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="bg-accent text-accent-foreground rounded-lg p-12 text-center">
            <h2 className="text-3xl font-serif font-bold mb-4">
              Pronto para Criar Memórias?
            </h2>
            <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
              Entre em contato comigo para discutir seu projeto e agendar uma sessão.
            </p>
            <Link href="/contato">
              <Button variant="secondary" size="lg">
                Agendar Sessão
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
