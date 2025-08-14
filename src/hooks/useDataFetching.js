import { useCallback } from 'react';
import { fetchAllPlatformData } from '@/services/appDataService';

export const useDataFetching = (
  supabaseClient,
  setUsers,
  setPendingUsers,
  setNewsItems,
  setUserRequests,
  setFaqItems,
  setEvents,
  setSupportTickets,
  setSystemNotifications,
  setEvolutionVideos,
  toast,
  logoutFn
) => {
  const fetchAllCurrentUserData = useCallback(async (client, forUser) => {
    if (!client) {
      console.error("fetchAllCurrentUserData: Supabase client is not available.");
      toast({ title: "Erro de Conexão", description: "Não foi possível conectar ao servidor.", variant: "destructive" });
      return;
    }
    if (!forUser || !forUser.id) {
        console.error("fetchAllCurrentUserData: User context is not available.");
        toast({ title: "Erro de Autenticação", description: "Sessão de usuário inválida.", variant: "destructive" });
        if (logoutFn) logoutFn(true);
        return;
    }
    
    await fetchAllPlatformData(
      client,
      setUsers,
      setPendingUsers,
      setNewsItems,
      setUserRequests,
      setFaqItems,
      setEvents,
      setSupportTickets,
      setSystemNotifications,
      setEvolutionVideos,
      toast,
      logoutFn,
      forUser 
    );
  }, [
    setUsers, setPendingUsers, setNewsItems, setUserRequests, 
    setFaqItems, setEvents, setSupportTickets, setSystemNotifications, 
    setEvolutionVideos, toast, logoutFn
  ]);

  return { fetchAllCurrentUserData };
};