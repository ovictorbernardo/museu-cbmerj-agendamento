import React, { useState } from 'react';
import AdminCalendarSettings from './AdminCalendarSettings';
import BookingsManager from './BookingsManager';
import { useAgenda } from '../hooks/useAgenda';
import { useBookings } from '../hooks/useBookings';

const AdminPanel = ({ mesAno }) => {
  const [activeTab, setActiveTab] = useState('agenda');
  
  const { 
    agenda, 
    loading: agendaLoading, 
    saveAgenda, 
    usingLocalData,
    firebaseConnected,
    forceLocalMode
  } = useAgenda(mesAno);

  const { bookings, loading: bookingsLoading, updateBookingStatus } = useBookings();

  const handleAgendaSave = async (novosDados) => {
    try {
      await saveAgenda(novosDados);
      if (usingLocalData) {
        alert('✅ Agenda salva localmente! (Firebase offline)');
      } else {
        alert('✅ Agenda salva no Firebase!');
      }
    } catch (error) {
      alert('❌ Erro ao salvar agenda: ' + error.message);
    }
  };

  const handleBookingStatusUpdate = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, status);
      alert(`✅ Reserva ${status} com sucesso!`);
    } catch (error) {
      alert('❌ Erro ao atualizar reserva: ' + error.message);
    }
  };

  const handleForceLocalMode = () => {
    forceLocalMode();
    alert('🔧 Modo local ativado! Usando dados pré-cadastrados.');
  };

  if (agendaLoading && activeTab === 'agenda') {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Conectando com o sistema...</p>
      </div>
    );
  }

  if (bookingsLoading && activeTab === 'reservas') {
    return <div className="text-center p-8">Carregando reservas...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Banner de Status */}
      <div className={`p-4 border-b ${
        usingLocalData 
          ? 'bg-yellow-50 border-yellow-200' 
          : 'bg-green-50 border-green-200'
      }`}>
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${
              usingLocalData ? 'bg-yellow-500' : 'bg-green-500'
            }`}></div>
            <div>
              <strong className={
                usingLocalData ? 'text-yellow-800' : 'text-green-800'
              }>
                {usingLocalData ? '⚠️ Modo Local' : '✅ Conectado ao Firebase'}
              </strong>
              <p className={`text-sm ${
                usingLocalData ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {usingLocalData 
                  ? 'Usando dados pré-cadastrados. Modificações serão salvas quando online.' 
                  : 'Sistema em tempo real. Todas as mudanças são sincronizadas.'
                }
              </p>
            </div>
          </div>
          
          {usingLocalData && (
            <button
              onClick={handleForceLocalMode}
              className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
              title="Recarregar dados locais"
            >
              🔄 Recarregar Dados
            </button>
          )}
        </div>
      </div>

      {/* Tabs de Navegação */}
      <div className="border-b">
        <nav className="flex">
          <button
            onClick={() => setActiveTab('agenda')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'agenda'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            📅 Configurar Agenda
          </button>
          <button
            onClick={() => setActiveTab('reservas')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'reservas'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            📋 Gerenciar Reservas
          </button>
        </nav>
      </div>

      {/* Conteúdo das Tabs */}
      <div className="p-6">
        {activeTab === 'agenda' && (
          <AdminCalendarSettings
            agenda={agenda}
            onSave={handleAgendaSave}
            mesAno={mesAno}
          />
        )}

        {activeTab === 'reservas' && (
          <BookingsManager
            bookings={bookings}
            onStatusUpdate={handleBookingStatusUpdate}
            mesAno={mesAno}
          />
        )}
      </div>
    </div>
  );
};

export default AdminPanel;