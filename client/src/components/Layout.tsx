import { Link } from 'wouter';
import { Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';

export function Layout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [branding, setBranding] = useState({ siteName: 'Ellen Alves Studio', logoUrl: '/manus-storage/logo-ea-clean_f2bb068d.png' });
  const getBranding = trpc.settings.getBranding.useQuery();

  useEffect(() => {
    if (getBranding.data) {
      setBranding(getBranding.data);
    }
  }, [getBranding.data]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="container flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img src={branding.logoUrl} alt={`${branding.siteName} Logo`} className="h-12 w-auto" />
            <span className="text-2xl font-serif font-bold text-accent">{branding.siteName}</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-foreground hover:text-accent transition-colors">Início</Link>
            <Link href="/galeria" className="text-foreground hover:text-accent transition-colors">Galeria</Link>
            <Link href="/sobre" className="text-foreground hover:text-accent transition-colors">Sobre</Link>
            <Link href="/depoimentos" className="text-foreground hover:text-accent transition-colors">Depoimentos</Link>
            <Link href="/agendamento" className="text-foreground hover:text-accent transition-colors">Agendamento</Link>
            <Link href="/contato" className="text-foreground hover:text-accent transition-colors">Contato</Link>
            <Link href="/client-login" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Acesso de Cliente
            </Link>
            <Link href="/admin" className="px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors">
              Admin
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-border bg-card">
            <div className="container py-4 flex flex-col gap-4">
              <Link href="/" className="text-foreground hover:text-accent transition-colors">Início</Link>
              <Link href="/galeria" className="text-foreground hover:text-accent transition-colors">Galeria</Link>
              <Link href="/sobre" className="text-foreground hover:text-accent transition-colors">Sobre</Link>
              <Link href="/depoimentos" className="text-foreground hover:text-accent transition-colors">Depoimentos</Link>
              <Link href="/agendamento" className="text-foreground hover:text-accent transition-colors">Agendamento</Link>
              <Link href="/contato" className="text-foreground hover:text-accent transition-colors">Contato</Link>
              <Link href="/client-login" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-block">
                Acesso de Cliente
              </Link>
              <Link href="/admin" className="px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors inline-block">
                Admin
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-20">
        <div className="container py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-serif text-lg font-bold mb-4">{branding.siteName}</h3>
              <p className="text-muted-foreground">
                Fotografia autoral e romântica para momentos inesquecíveis.
              </p>
            </div>
            <div>
              <h4 className="font-serif font-bold mb-4">Links</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/" className="hover:text-foreground transition-colors">Início</Link></li>
                <li><Link href="/galeria" className="hover:text-foreground transition-colors">Galeria</Link></li>
                <li><Link href="/depoimentos" className="hover:text-foreground transition-colors">Depoimentos</Link></li>
                <li><Link href="/agendamento" className="hover:text-foreground transition-colors">Agendamento</Link></li>
                <li><Link href="/contato" className="hover:text-foreground transition-colors">Contato</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-serif font-bold mb-4">Contato</h4>
              <p className="text-muted-foreground">
                <a href="mailto:ellenalvesstudio@gmail.com" className="hover:text-foreground transition-colors">
                  ellenalvesstudio@gmail.com
                </a>
              </p>
              <p className="text-muted-foreground">
                <a href="https://wa.me/5532998372504" className="hover:text-foreground transition-colors">
                  WhatsApp (32) 99837-2504
                </a>
              </p>
            </div>
          </div>
          <div className="border-t border-border pt-8 text-center text-muted-foreground">
            <p>&copy; 2026 Ellen Alves Studio. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
