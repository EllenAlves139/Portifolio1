import { MessageSquare, X, Send } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useContactCreate } from '@/hooks/useNewsletter';

export function FloatingChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'initial' | 'form'>('initial');
  const contactMutation = useContactCreate();

  const handleSendMessage = async () => {
    if (!name || !phone || !message) {
      toast.error('Preencha todos os campos');
      return;
    }

    try {
      await contactMutation.mutateAsync({ name, phone, message });
      toast.success('Mensagem enviada com sucesso!');
      setName('');
      setPhone('');
      setMessage('');
      setStep('initial');
      setIsOpen(false);
    } catch (error) {
      toast.error('Erro ao enviar mensagem');
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 z-40 w-14 h-14 rounded-full bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110"
        aria-label="Chat"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {/* Chat Popup */}
      {isOpen && (
        <div className="fixed bottom-24 left-6 z-40 bg-card rounded-lg shadow-2xl border border-border w-80 animate-in fade-in slide-in-from-bottom-2">
          <div className="bg-accent text-accent-foreground p-4 rounded-t-lg">
            <h3 className="font-serif font-bold">Envie uma Mensagem</h3>
            <p className="text-sm opacity-90">Responderemos em breve</p>
          </div>

          <div className="p-4 space-y-4">
            {step === 'initial' ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Tem alguma dúvida? Entre em contato conosco preenchendo o formulário abaixo.
                </p>
                <button
                  onClick={() => setStep('form')}
                  className="w-full bg-accent text-accent-foreground font-medium py-2 px-4 rounded-lg hover:bg-accent/90 transition-colors"
                >
                  Enviar Mensagem
                </button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Seu nome"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm"
                />
                <input
                  type="tel"
                  placeholder="Seu telefone / WhatsApp"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm"
                />
                <textarea
                  placeholder="Sua mensagem"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-border rounded-lg text-sm resize-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setStep('initial')}
                    className="flex-1 bg-muted text-foreground font-medium py-2 px-4 rounded-lg hover:bg-muted/80 transition-colors"
                  >
                    Voltar
                  </button>
                  <button
                    onClick={handleSendMessage}
                    disabled={contactMutation.isPending}
                    className="flex-1 bg-accent text-accent-foreground font-medium py-2 px-4 rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Send size={16} />
                    Enviar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
