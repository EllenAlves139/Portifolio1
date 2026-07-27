import { useLocation } from 'wouter';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AdminAlbumsTab } from '@/components/AdminAlbumsTab';
import { AdminCategoriesTab } from '@/components/AdminCategoriesTab';
import { AdminTestimonialsTab } from '@/components/AdminTestimonialsTab';
import { AdminCarouselTab } from '@/components/AdminCarouselTab';
import { AdminManifestoTab } from '@/components/AdminManifestoTab';
import { AdminAboutTab } from '@/components/AdminAboutTab';
import { AdminServicesTab } from '@/components/AdminServicesTab';
import { AdminBookingsTab } from '@/components/AdminBookingsTab';
import { AdminMessagesTab } from '@/components/AdminMessagesTab';
import { AdminBrandingTab } from '@/components/AdminBrandingTab';
import { AdminClientsTab } from '@/components/AdminClientsTab';
import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, logout } = useAdminAuth();
  const [activeTab, setActiveTab] = useState('services');

  if (!isAuthenticated) {
    setLocation('/admin');
    return null;
  }

  const handleLogout = () => {
    logout();
    toast.success('Desconectado com sucesso');
    setLocation('/');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="container h-20 flex items-center justify-between">
          <h1 className="text-2xl font-serif font-bold text-foreground">
            Painel Administrativo
          </h1>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="gap-2"
          >
            <LogOut size={18} />
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-11 mb-8">
            <TabsTrigger value="bookings">Agendamentos</TabsTrigger>
            <TabsTrigger value="services">Serviços</TabsTrigger>
            <TabsTrigger value="albums">Álbuns</TabsTrigger>
            <TabsTrigger value="categories">Categorias</TabsTrigger>
            <TabsTrigger value="testimonials">Depoimentos</TabsTrigger>
            <TabsTrigger value="carousel">Carrossel</TabsTrigger>
            <TabsTrigger value="manifesto">Manifesto</TabsTrigger>
            <TabsTrigger value="about">Sobre</TabsTrigger>
            <TabsTrigger value="messages">Mensagens</TabsTrigger>
            <TabsTrigger value="branding">Branding</TabsTrigger>
            <TabsTrigger value="clients">Clientes</TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <AdminBookingsTab />
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services">
            <AdminServicesTab />
          </TabsContent>

          {/* Albums Tab */}
          <TabsContent value="albums">
            <AdminAlbumsTab />
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <AdminCategoriesTab />
          </TabsContent>

          {/* Testimonials Tab */}
          <TabsContent value="testimonials">
            <AdminTestimonialsTab />
          </TabsContent>

          {/* Carousel Tab */}
          <TabsContent value="carousel">
            <AdminCarouselTab />
          </TabsContent>

          {/* Manifesto Tab */}
          <TabsContent value="manifesto">
            <AdminManifestoTab />
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about">
            <AdminAboutTab />
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <AdminMessagesTab />
          </TabsContent>

          {/* Branding Tab */}
          <TabsContent value="branding">
            <AdminBrandingTab />
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients">
            <AdminClientsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
