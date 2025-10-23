import { useState, useEffect } from 'react';
import { AgendaService } from '../services/agendaService';
import { getAgendaByMesAno } from '../utils/initialData';

export const useAgenda = (mesAno) => {
  const [agenda, setAgenda] = useState(() => getAgendaByMesAno(mesAno));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usingLocalData, setUsingLocalData] = useState(true);
  const [firebaseConnected, setFirebaseConnected] = useState(false);

  useEffect(() => {
    const loadAgenda = async () => {
      try {
        setLoading(true);
        
        // Tenta conectar com Firebase
        await new Promise((resolve, reject) => {
          const unsubscribe = AgendaService.subscribeToAgenda(
            mesAno,
            (firebaseData) => {
              if (firebaseData.dias && firebaseData.dias.length > 0) {
                // ✅ Firebase tem dados - usa eles
                setAgenda(firebaseData);
                setUsingLocalData(false);
                setFirebaseConnected(true);
                console.log('✅ Conectado ao Firebase - Dados em tempo real');
              } else {
                // ✅ Firebase vazio - usa dados locais mas marca como conectado
                setAgenda(getAgendaByMesAno(mesAno));
                setUsingLocalData(true);
                setFirebaseConnected(true);
                console.log('⚠️ Firebase conectado mas vazio - Usando dados locais');
                
                // Opcional: Sincroniza dados locais com Firebase
                AgendaService.saveAgenda(mesAno, getAgendaByMesAno(mesAno))
                  .then(() => console.log('📤 Dados locais sincronizados com Firebase'))
                  .catch(err => console.log('❌ Falha na sincronização:', err));
              }
              unsubscribe();
              resolve();
            },
            (firebaseError) => {
              // ❌ Firebase offline - usa dados locais
              console.log('❌ Firebase offline - Usando dados locais');
              setAgenda(getAgendaByMesAno(mesAno));
              setUsingLocalData(true);
              setFirebaseConnected(false);
              setError('Firebase offline - Modo local ativo');
              unsubscribe();
              resolve(); // Não rejeita, só usa dados locais
            }
          );
        });
        
      } catch (err) {
        // ❌ Erro geral - usa dados locais
        console.log('❌ Erro geral - Usando dados locais:', err);
        setAgenda(getAgendaByMesAno(mesAno));
        setUsingLocalData(true);
        setFirebaseConnected(false);
        setError('Sistema offline - Modo local');
      } finally {
        setLoading(false);
      }
    };

    loadAgenda();
  }, [mesAno]);

  const saveAgenda = async (dadosAgenda) => {
    try {
      // Tenta salvar no Firebase
      await AgendaService.saveAgenda(mesAno, dadosAgenda);
      setAgenda(dadosAgenda);
      setUsingLocalData(false);
      setFirebaseConnected(true);
      setError(null);
      console.log('✅ Dados salvos no Firebase');
      return true;
    } catch (err) {
      // Se falhar, salva localmente mesmo
      console.log('❌ Erro ao salvar no Firebase, salvando localmente:', err);
      setAgenda(dadosAgenda);
      setUsingLocalData(true);
      setFirebaseConnected(false);
      setError('Firebase offline - Dados salvos localmente');
      return true; // Retorna sucesso mesmo offline
    }
  };

  const forceLocalMode = () => {
    setUsingLocalData(true);
    setFirebaseConnected(false);
    setAgenda(getAgendaByMesAno(mesAno));
    setError('Modo local forçado');
  };

  return { 
    agenda, 
    loading, 
    error, 
    saveAgenda,
    usingLocalData,
    firebaseConnected,
    forceLocalMode
  };
};