import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, Clock, MapPin, CheckCircle, X } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';

interface BookingSuccess {
  id: number;
  serviceName: string;
  clientName: string;
  clientEmail: string;
  scheduledDate: Date;
  selectedTime: string;
}

export default function Scheduling() {
  const { data: services, isLoading: isLoadingServices } = trpc.services.list.useQuery();
  const bookingMutation = trpc.bookings.create.useMutation();

  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<BookingSuccess | null>(null);

  // Generate available time slots
  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
  ];

  // Get minimum date (today)
  const today = new Date();
  const minDate = today.toISOString().split('T')[0];

  // Get maximum date (90 days from now)
  const maxDate = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== Form submitted ===', { selectedService, selectedDate, selectedTime, clientName, clientEmail, isFormValid });
    console.log('Form validity check:', { selectedService: selectedService !== null, selectedDate: !!selectedDate, selectedTime: !!selectedTime, clientName: !!clientName.trim(), clientEmail: !!clientEmail.trim() });

    if (!selectedService || !selectedDate || !selectedTime || !clientName || !clientEmail) {
      toast.error('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setIsSubmitting(true);
    try {
      // Combine date and time
      const scheduledDate = new Date(`${selectedDate}T${selectedTime}:00`);
      
      console.log('Booking data:', {
        serviceId: selectedService,
        clientName,
        clientEmail,
        clientPhone,
        scheduledDate,
        scheduledDateMs: scheduledDate.getTime(),
        notes,
      });

      console.log('Calling bookingMutation with:', {
        serviceId: selectedService,
        clientName,
        clientEmail,
        clientPhone: clientPhone || undefined,
        scheduledDate,
        notes: notes || undefined,
      });

      const result = await bookingMutation.mutateAsync({
        serviceId: selectedService,
        clientName,
        clientEmail,
        clientPhone: clientPhone || undefined,
        scheduledDate,
        notes: notes || undefined,
      });

      console.log('✅ Booking result:', result);
      
      // Show success modal
      const serviceName = services?.find((s) => s.id === selectedService)?.name || 'Serviço';
      setBookingSuccess({
        id: result.bookingId,
        serviceName,
        clientName,
        clientEmail,
        scheduledDate,
        selectedTime,
      });
      
      // Reset form
      setSelectedService(null);
      setSelectedDate('');
      setSelectedTime('');
      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setNotes('');
    } catch (error: any) {
      console.error('❌ Scheduling error:', error);
      console.error('Error details:', {
        message: error?.message,
        code: error?.code,
        shape: error?.shape,
      });
      toast.error(`Erro ao realizar agendamento: ${error?.message || 'Tente novamente.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseSuccess = () => {
    setBookingSuccess(null);
  };

  if (isLoadingServices) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <Spinner />
        </div>
      </Layout>
    );
  }

  const isFormValid = Boolean(selectedService !== null && selectedDate && selectedTime && clientName.trim() && clientEmail.trim());

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Agende sua Sessão</h1>
            <p className="text-lg text-gray-600">
              Escolha o serviço, data e horário que melhor se adequam a você
            </p>
          </div>

          {/* Scheduling Form */}
          <Card className="p-8 shadow-lg">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Service Selection */}
              <div>
                <Label className="text-lg font-semibold mb-4 block">Selecione o Serviço *</Label>
                {services && services.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((service) => (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => {
                          console.log('Selected service:', service.id);
                          setSelectedService(service.id);
                        }}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          selectedService === service.id
                            ? 'border-orange-500 bg-orange-50'
                            : 'border-gray-200 hover:border-orange-300'
                        }`}
                      >
                        <h3 className="font-semibold text-gray-900">{service.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                        <div className="flex justify-between items-center mt-3">
                          <span className="text-orange-600 font-bold">R$ {service.price}</span>
                          <span className="text-sm text-gray-500">{service.duration} min</span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Nenhum serviço disponível</p>
                )}
              </div>

              {/* Date Selection */}
              <div>
                <Label htmlFor="date" className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Data da Sessão *
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    console.log('Selected date:', e.target.value);
                    setSelectedDate(e.target.value);
                  }}
                  min={minDate}
                  max={maxDate}
                  className="mt-2 text-base"
                  required
                />
              </div>

              {/* Time Selection */}
              <div>
                <Label className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Horário da Sessão *
                </Label>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => {
                        console.log('Selected time:', time);
                        setSelectedTime(time);
                      }}
                      className={`py-2 px-3 rounded-lg border-2 transition-all font-medium ${
                        selectedTime === time
                          ? 'border-orange-500 bg-orange-500 text-white'
                          : 'border-gray-200 hover:border-orange-300 text-gray-700'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Client Information */}
              <div className="space-y-4 pt-4 border-t">
                <h3 className="text-lg font-semibold">Seus Dados</h3>

                <div>
                  <Label htmlFor="name">Nome Completo *</Label>
                  <Input
                    id="name"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Seu nome"
                    required
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Telefone (WhatsApp)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Observações</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Conte-nos mais sobre sua sessão (local preferido, ideias, etc)"
                    className="mt-2 resize-none"
                    rows={4}
                  />
                </div>
              </div>

              {/* Summary */}
              {selectedService && selectedDate && selectedTime && (
                <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Resumo do Agendamento</h4>
                  <div className="space-y-1 text-sm text-gray-700">
                    <p>
                      <strong>Serviço:</strong>{' '}
                      {services?.find((s) => s.id === selectedService)?.name}
                    </p>
                    <p>
                      <strong>Data:</strong>{' '}
                      {new Date(selectedDate).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    <p>
                      <strong>Horário:</strong> {selectedTime}
                    </p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting || !isFormValid}
                onClick={() => console.log('Button clicked, isFormValid:', isFormValid)}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white text-lg py-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Spinner className="w-4 h-4" />
                    Agendando...
                  </span>
                ) : (
                  'Confirmar Agendamento'
                )}
              </Button>

              {!isFormValid && (
                <p className="text-sm text-orange-600 text-center">
                  Preencha todos os campos obrigatórios para confirmar o agendamento
                </p>
              )}

              <p className="text-xs text-gray-500 text-center">
                * Campos obrigatórios. Você receberá uma confirmação por email.
              </p>
            </form>
          </Card>

          {/* Info Section */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 text-center">
              <Calendar className="w-8 h-8 mx-auto text-orange-500 mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">Flexibilidade</h3>
              <p className="text-sm text-gray-600">
                Escolha entre 90 dias de disponibilidade
              </p>
            </Card>

            <Card className="p-6 text-center">
              <Clock className="w-8 h-8 mx-auto text-orange-500 mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">Horários Variados</h3>
              <p className="text-sm text-gray-600">
                Múltiplos horários disponíveis durante o dia
              </p>
            </Card>

            <Card className="p-6 text-center">
              <MapPin className="w-8 h-8 mx-auto text-orange-500 mb-3" />
              <h3 className="font-semibold text-gray-900 mb-2">Personalizado</h3>
              <p className="text-sm text-gray-600">
                Deixe suas preferências e ideias
              </p>
            </Card>
          </div>
        </div>
      </div>

      {/* Success Modal with Animation */}
      {bookingSuccess && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-300">
            {/* Close Button */}
            <button
              onClick={handleCloseSuccess}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>

            {/* Success Content */}
            <div className="p-8 text-center">
              {/* Animated Checkmark */}
              <div className="mb-6 flex justify-center">
                <div className="relative w-20 h-20">
                  <div className="absolute inset-0 bg-green-100 rounded-full animate-pulse" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <CheckCircle className="w-16 h-16 text-green-500 animate-bounce" />
                  </div>
                </div>
              </div>

              {/* Success Message */}
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Agendamento Confirmado!
              </h2>
              <p className="text-gray-600 mb-6">
                Sua sessão foi agendada com sucesso. Você receberá uma confirmação por email.
              </p>

              {/* Booking Details */}
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-6 mb-6 text-left space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-8 w-8 rounded-md bg-orange-500 text-white">
                      <span className="text-sm font-semibold">📸</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Serviço</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {bookingSuccess.serviceName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-8 w-8 rounded-md bg-orange-500 text-white">
                      <Calendar className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Data</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {bookingSuccess.scheduledDate.toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-8 w-8 rounded-md bg-orange-500 text-white">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Horário</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {bookingSuccess.selectedTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-8 w-8 rounded-md bg-orange-500 text-white">
                      <span className="text-sm font-semibold">👤</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Nome</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {bookingSuccess.clientName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-8 w-8 rounded-md bg-orange-500 text-white">
                      <span className="text-sm font-semibold">✉️</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Email</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {bookingSuccess.clientEmail}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-orange-200">
                  <p className="text-sm text-gray-600 mb-1">ID do Agendamento</p>
                  <p className="text-sm font-mono text-gray-900 bg-white rounded px-3 py-2">
                    #{bookingSuccess.id}
                  </p>
                </div>
              </div>

              {/* Info Message */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
                <p className="text-sm text-blue-900">
                  <strong>📧 Próximos passos:</strong> Você receberá um email de confirmação com todos os detalhes. Caso tenha dúvidas, entre em contato conosco.
                </p>
              </div>

              {/* Close Button */}
              <Button
                onClick={handleCloseSuccess}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg transition-colors"
              >
                Voltar ao Agendamento
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
