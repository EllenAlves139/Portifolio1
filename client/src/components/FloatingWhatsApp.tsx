import { MessageCircle, X } from 'lucide-react';
import { useState } from 'react';

export function FloatingWhatsApp() {
  const [isOpen, setIsOpen] = useState(false);
  const whatsappNumber = '5531999999999';
  const message = 'Olá! Gostaria de saber mais sobre seus serviços de fotografia.';

  const handleWhatsAppClick = () => {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110"
        aria-label="WhatsApp"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Popup Menu */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-40 bg-white rounded-lg shadow-2xl border border-gray-200 p-4 w-64 animate-in fade-in slide-in-from-bottom-2">
          <div className="mb-4">
            <h3 className="font-serif font-bold text-foreground mb-2">
              Fale conosco no WhatsApp
            </h3>
            <p className="text-sm text-muted-foreground">
              Responderemos em breve com informações sobre nossos serviços.
            </p>
          </div>
          <button
            onClick={handleWhatsAppClick}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Enviar Mensagem
          </button>
        </div>
      )}
    </>
  );
}
