import React, { useState } from 'react';

const BookingForm = ({ selectedDay, mesAno, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState({
    nome: '',
    email: '',
    telefone: '',
    adultos: 1,
    criancas: 0,
    horario: (selectedDay?.horarios?.[0]) || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === 'adultos' || name === 'criancas' ? Number(value) : value }));
  };

  const submit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      dia: selectedDay.dia,
      mesAno
    });
  };

  if (!selectedDay) return null;

  return (
    <div className="bg-white rounded-lg shadow p-6 mt-6">
      <h3 className="text-xl font-semibold mb-4">Agendar — Dia {selectedDay.dia} de {mesAno}</h3>
      <form onSubmit={submit} className="space-y-3">
        <input name="nome" placeholder="Nome" value={form.nome} onChange={handleChange} className="w-full border rounded px-3 py-2" required />
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} className="w-full border rounded px-3 py-2" required />
        <input name="telefone" placeholder="Telefone" value={form.telefone} onChange={handleChange} className="w-full border rounded px-3 py-2" />
        <select name="horario" value={form.horario} onChange={handleChange} className="w-full border rounded px-3 py-2" required>
          {(selectedDay.horarios || []).map(h => <option key={h} value={h}>{h}</option>)}
        </select>
        <div className="flex gap-2">
          <input type="number" name="adultos" min="1" value={form.adultos} onChange={handleChange} className="w-1/2 border rounded px-3 py-2" />
          <input type="number" name="criancas" min="0" value={form.criancas} onChange={handleChange} className="w-1/2 border rounded px-3 py-2" />
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={loading} className="bg-green-600 text-white px-4 py-2 rounded">
            {loading ? 'Enviando...' : 'Confirmar Agendamento'}
          </button>
          <button type="button" onClick={onCancel} className="bg-gray-300 px-4 py-2 rounded">Cancelar</button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;