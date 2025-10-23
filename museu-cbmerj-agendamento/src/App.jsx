import React, { useState } from 'react';
import Calendar from './components/Calendar';
import BookingForm from './components/BookingForm';
import AdminPanel from './components/AdminPanel';
import UserBookings from './components/UserBookings';
import { useAgenda } from './hooks/useAgenda';
import { useBookings } from './hooks/useBookings';

const App = () => {
  const [currentView, setCurrentView] = useState('visitante');
  const [selectedDay, setSelectedDay] = useState(null);
  const [currentMesAno] = useState('10-2025');

  const { agenda, loading: agendaLoading, saveAgenda } = useAgenda(currentMesAno);
  const { createBooking, updateBookingStatus } = useBookings();

  const [bookingLoading, setBookingLoading] = useState(false);

  const handleDaySelect = (day) => {
    if (currentView === 'visitante' && day.status === 'disponivel') {
      setSelectedDay(day);
    }
  };

  const handleBookingSubmit = async (bookingData) => {
    setBookingLoading(true);
    try {
      await createBooking(bookingData);
      setSelectedDay(null);
      alert('Agendamento realizado com sucesso! Aguarde confirmação por email.');
    } catch (error) {
      alert('Erro ao realizar agendamento. Tente novamente.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleAgendaSave = async (novosDados) => {
    try {
      await saveAgenda(novosDados);
      alert('Agenda atualizada com sucesso!');
    } catch (error) {
      alert('Erro ao salvar agenda.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-red-600 text-white p-4 shadow-lg">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Museu CBMERJ - Agendamento Online</h1>
          <nav className="flex space-x-2">
            <button
              onClick={() => setCurrentView('visitante')}
              className={`px-4 py-2 rounded transition-colors ${
                currentView === 'visitante' ? 'bg-white text-red-600 font-semibold' : 'bg-red-700 hover:bg-red-800'
              }`}
            >
              🏠 Agenda Pública
            </button>
            <button
              onClick={() => setCurrentView('meus-agendamentos')}
              className={`px-4 py-2 rounded transition-colors ${
                currentView === 'meus-agendamentos' ? 'bg-white text-red-600 font-semibold' : 'bg-red-700 hover:bg-red-800'
              }`}
            >
              📋 Meus Agendamentos
            </button>
            <button
              onClick={() => setCurrentView('admin')}
              className={`px-4 py-2 rounded transition-colors ${
                currentView === 'admin' ? 'bg-white text-red-600 font-semibold' : 'bg-red-700 hover:bg-red-800'
              }`}
            >
              ⚙️ Área do Administrador
            </button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto p-4">
        {currentView === 'visitante' && (
          <>
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Agenda do Museu - Outubro 2025</h2>
              {agendaLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
                  <p className="mt-4 text-gray-600">Carregando agenda...</p>
                </div>
              ) : (
                <Calendar
                  mesAno={currentMesAno}
                  dias={agenda.dias}
                  onDaySelect={handleDaySelect}
                  selectedDay={selectedDay?.dia}
                />
              )}
            </div>

            {selectedDay && (
              <BookingForm
                selectedDay={selectedDay}
                mesAno={currentMesAno}
                onSubmit={handleBookingSubmit}
                onCancel={() => setSelectedDay(null)}
                loading={bookingLoading}
              />
            )}
          </>
        )}

        {currentView === 'admin' && (
          <AdminPanel
            mesAno={currentMesAno}
            agenda={agenda}
            onAgendaSave={handleAgendaSave}
            onBookingStatusUpdate={updateBookingStatus}
          />
        )}

        {currentView === 'meus-agendamentos' && (
          <UserBookings mesAno={currentMesAno} />
        )}
      </main>

      <footer className="bg-gray-800 text-white p-4 mt-8">
        <div className="container mx-auto text-center">
          <p>Museu do Corpo de Bombeiros Militar do Estado do Rio de Janeiro</p>
        </div>
      </footer>
    </div>
  );
};

export default App;