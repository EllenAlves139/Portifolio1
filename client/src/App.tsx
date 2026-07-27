import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import Home from "./pages/Home";
import Gallery from "./pages/Gallery";
import AlbumView from "./pages/AlbumView";
import ClientAccess from "./pages/ClientAccess";
import About from "./pages/About";
import Contact from "./pages/Contact";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import { FloatingChat } from "./components/FloatingChat";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import Testimonials from "./pages/Testimonials";
import Scheduling from "./pages/Scheduling";
import ClientRegister from "./pages/ClientRegister";
import ClientLogin from "./pages/ClientLogin";
import ClientDashboard from "./pages/ClientDashboard";

function Router() {
  return (
    <>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/galeria" component={Gallery} />
        <Route path="/album/:slug" component={AlbumView} />
        <Route path="/download/:clientSlug" component={ClientAccess} />
        <Route path="/sobre" component={About} />
        <Route path="/contato" component={Contact} />
        <Route path="/depoimentos" component={Testimonials} />
        <Route path="/agendamento" component={Scheduling} />
        <Route path="/client-register" component={ClientRegister} />
        <Route path="/client-login" component={ClientLogin} />
        <Route path="/client-dashboard" component={ClientDashboard} />
        <Route path="/admin" component={AdminLogin} />
        <Route path="/admin/dashboard" component={AdminDashboard} />
        <Route path="/404" component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
      <FloatingChat />
      <FloatingWhatsApp />
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AdminAuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AdminAuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
