import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar, Clock, User, Mail, Phone, FileText, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';

interface Booking {
  id: number;
  serviceId: number;
  clientName: string;
  clientEmail: string;
  clientPhone?: string | null;
  scheduledDate: Date | string;
  notes?: string | null;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface Service {
  id: number;
  name: string;
  price: number;
  duration: number;
}

export function AdminBookingsTab() {
  const { data: bookings, isLoading, refetch } = trpc.admin.bookings.list.useQuery();
  const { data: services } = trpc.services.list.useQuery();
  const updateStatusMutation = trpc.admin.bookings.updateStatus.useMutation();
  
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const getServiceName = (serviceId: number) => {
    return services?.find(s => s.id === serviceId)?.name || 'Serviço desconhecido';
  };

  const formatDate = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendente';
      case 'confirmed':
        return 'Confirmado';
      case 'cancelled':
        return 'Cancelado';
      case 'completed':
        return 'Concluído';
      default:
        return status;
    }
  };

  const handleStatusChange = async (bookingId: number, newStatus: 'confirmed' | 'cancelled' | 'completed') => {
    try {
      await updateStatusMutation.mutateAsync({
        id: bookingId,
        status: newStatus,
      });
      toast.success(`Agendamento ${getStatusLabel(newStatus).toLowerCase()} com sucesso!`);
      refetch();
      setShowDetails(false);
    } catch (error: any) {
      toast.error(`Erro ao atualizar agendamento: ${error?.message || 'Tente novamente'}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner />
      </div>
    );
  }

  const pendingBookings = bookings?.filter(b => b.status === 'pending') || [];
  const confirmedBookings = bookings?.filter(b => b.status === 'confirmed') || [];
  const completedBookings = bookings?.filter(b => b.status === 'completed') || [];
  const cancelledBookings = bookings?.filter(b => b.status === 'cancelled') || [];

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-br from-yellow-50 to-yellow-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pendentes</p>
              <p className="text-3xl font-bold text-yellow-700">{pendingBookings.length}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-yellow-600" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Confirmados</p>
              <p className="text-3xl font-bold text-green-700">{confirmedBookings.length}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Concluídos</p>
              <p className="text-3xl font-bold text-blue-700">{completedBookings.length}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-blue-600" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-red-50 to-red-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Cancelados</p>
              <p className="text-3xl font-bold text-red-700">{cancelledBookings.length}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
        </Card>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Todos os Agendamentos</h3>
        
        {!bookings || bookings.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-gray-500">Nenhum agendamento recebido ainda</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {bookings.map((booking) => (
              <Card key={booking.id} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-semibold text-lg">{booking.clientName}</h4>
                      <Badge className={getStatusColor(booking.status)}>
                        {getStatusLabel(booking.status)}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        <span>{getServiceName(booking.serviceId)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(booking.scheduledDate)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        <span>{booking.clientEmail}</span>
                      </div>
                      {booking.clientPhone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          <span>{booking.clientPhone}</span>
                        </div>
                      )}
                    </div>

                    {booking.notes && (
                      <div className="bg-gray-50 p-2 rounded text-sm mb-3">
                        <p className="font-semibold text-gray-700 mb-1">Observações:</p>
                        <p className="text-gray-600">{booking.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedBooking(booking);
                        setShowDetails(true);
                      }}
                    >
                      Detalhes
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Detalhes do Agendamento</DialogTitle>
            <DialogDescription>
              ID: #{selectedBooking?.id}
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div>
                  <p className="text-sm font-semibold text-gray-600">Cliente</p>
                  <p className="text-lg">{selectedBooking.clientName}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600">Email</p>
                  <p className="text-sm">{selectedBooking.clientEmail}</p>
                </div>
                {selectedBooking.clientPhone && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Telefone</p>
                    <p className="text-sm">{selectedBooking.clientPhone}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-600">Serviço</p>
                  <p className="text-sm">{getServiceName(selectedBooking.serviceId)}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-600">Data e Hora</p>
                  <p className="text-sm">{formatDate(selectedBooking.scheduledDate)}</p>
                </div>
                {selectedBooking.notes && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Observações</p>
                    <p className="text-sm">{selectedBooking.notes}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-600">Status</p>
                  <Badge className={getStatusColor(selectedBooking.status)}>
                    {getStatusLabel(selectedBooking.status)}
                  </Badge>
                </div>
              </div>

              {selectedBooking.status === 'pending' && (
                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => handleStatusChange(selectedBooking.id, 'confirmed')}
                    disabled={updateStatusMutation.isPending}
                  >
                    {updateStatusMutation.isPending ? <Spinner /> : 'Confirmar'}
                  </Button>
                  <Button
                    className="flex-1 bg-red-600 hover:bg-red-700"
                    onClick={() => handleStatusChange(selectedBooking.id, 'cancelled')}
                    disabled={updateStatusMutation.isPending}
                  >
                    {updateStatusMutation.isPending ? <Spinner /> : 'Cancelar'}
                  </Button>
                </div>
              )}

              {selectedBooking.status === 'confirmed' && (
                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    onClick={() => handleStatusChange(selectedBooking.id, 'completed')}
                    disabled={updateStatusMutation.isPending}
                  >
                    {updateStatusMutation.isPending ? <Spinner /> : 'Marcar como Concluído'}
                  </Button>
                  <Button
                    className="flex-1 bg-red-600 hover:bg-red-700"
                    onClick={() => handleStatusChange(selectedBooking.id, 'cancelled')}
                    disabled={updateStatusMutation.isPending}
                  >
                    {updateStatusMutation.isPending ? <Spinner /> : 'Cancelar'}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
