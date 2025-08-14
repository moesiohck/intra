import { useState, useEffect, useCallback, useRef } from 'react';
import { initialAdminUser } from '@/config/initialData';
import { syncAdminUser } from '@/services/appDataService'; 
import { ensureAdminRoleForCurrentUser } from '@/services/userService';

export const useAuth = (supabaseClient, toast, setLoading, clearAllAppData, inactivityTimeout) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [appInitialized, setAppInitialized] = useState(false);
  const inactivityTimerRef = useRef(null);
  const isFirstLoadAuthEventRef = useRef(true);
  const authStateChangeInProgressRef = useRef(false);
  const initializationInProgressRef = useRef(false);

  const handleLogout = useCallback(async (isTimeout = false, isAuthError = false) => {
    if (!supabaseClient) {
      toast({ title: "Erro Crítico", description: "Cliente Supabase não disponível.", variant: "destructive" });
      clearAllAppData(); 
      setLoading(false);
      setAppInitialized(true); 
      return;
    }
    
    const wasLoggedIn = !!currentUser; 
    const isInitialAuthStillProcessing = isFirstLoadAuthEventRef.current;
    
    setLoading(true); 
    clearAllAppData(); 
    
    if (!isAuthError) { 
      try {
        const { error } = await supabaseClient.auth.signOut();
        if (error) {
          console.error("Erro no Logout Supabase:", error);
          if (error.message === "Session from session_id claim in JWT does not exist" || (error.code === 403 && error.error_code === "session_not_found") || error.message?.includes("Refresh Token Not Found") || error.message?.includes("Invalid Refresh Token")) {
            if (wasLoggedIn && !isInitialAuthStillProcessing) {
              toast({ title: "Sessão Finalizada", description: "Sua sessão já havia sido encerrada ou token inválido.", variant: "default" });
            }
          } else if (wasLoggedIn) {
            toast({ title: "Logout Realizado (Local)", description: "Você foi desconectado localmente. Houve um problema com o servidor.", variant: "default" });
          }
        } else {
          if (wasLoggedIn && !isInitialAuthStillProcessing) {
            toast({ title: "Logout Realizado", description: isTimeout ? "Você foi desconectado por inatividade." : "Você foi desconectado com sucesso." });
          }
        }
      } catch (e) {
        console.error("Exceção no Logout:", e);
        if (wasLoggedIn && !isInitialAuthStillProcessing) {
          toast({ title: "Erro Inesperado no Logout", description: "Ocorreu um erro inesperado ao tentar deslogar.", variant: "destructive" });
        }
      }
    } else if (wasLoggedIn && !isInitialAuthStillProcessing) {
        toast({ title: "Sessão Expirada", description: "Sua sessão expirou ou token inválido. Por favor, faça login novamente.", variant: "destructive" });
    }

    setLoading(false);
    setAppInitialized(true); 
  }, [supabaseClient, toast, clearAllAppData, currentUser, setLoading]);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    if (currentUser && currentUser.id) { 
      inactivityTimerRef.current = setTimeout(() => {
        handleLogout(true, false); 
      }, inactivityTimeout);
    }
  }, [currentUser, handleLogout, inactivityTimeout]);

  useEffect(() => {
    if (currentUser && currentUser.id) {
      resetInactivityTimer();
      window.addEventListener('mousemove', resetInactivityTimer);
      window.addEventListener('keydown', resetInactivityTimer);
      window.addEventListener('mousedown', resetInactivityTimer);
      window.addEventListener('touchstart', resetInactivityTimer);
    } else {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      window.removeEventListener('mousemove', resetInactivityTimer);
      window.removeEventListener('keydown', resetInactivityTimer);
      window.removeEventListener('mousedown', resetInactivityTimer);
      window.removeEventListener('touchstart', resetInactivityTimer);
    }

    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      window.removeEventListener('mousemove', resetInactivityTimer);
      window.removeEventListener('keydown', resetInactivityTimer);
      window.removeEventListener('mousedown', resetInactivityTimer);
      window.removeEventListener('touchstart', resetInactivityTimer);
    };
  }, [currentUser, resetInactivityTimer]);

  const loadUserProfile = useCallback(async (client, userId, isRetry = false) => {
    if (!userId) {
      console.error("loadUserProfile chamado com userId undefined");
      if (client) await client.auth.signOut().catch(console.error);
      clearAllAppData();
      return null;
    }
    const { data: userProfile, error: profileError } = await client
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError && profileError.code !== 'PGRST116') { 
      console.error("Erro ao buscar perfil:", profileError);
      if (!isRetry) {
        toast({ title: "Erro ao buscar perfil", description: profileError.message, variant: "destructive" });
      }
      if (client) await client.auth.signOut().catch(console.error); 
      clearAllAppData();
      return null;
    }
    
    if (userProfile && userProfile.status === 'approved') {
      localStorage.setItem('currentUser', JSON.stringify(userProfile));
      return userProfile;
    } else if (userProfile && userProfile.status !== 'approved') {
      if (!isRetry) {
        toast({ title: "Conta não aprovada", description: "Sua conta ainda está pendente ou foi rejeitada.", variant: "destructive" });
      }
      if (client) await client.auth.signOut().catch(console.error);
      clearAllAppData();
      return null;
    } else if (!userProfile) {
      console.warn("Perfil público não encontrado para o usuário:", userId);
      if (!isRetry) {
         toast({ title: "Perfil não encontrado", description: "Seu perfil público não foi encontrado. Tentando sincronizar...", variant: "default" });
         try {
           if (client) await client.rpc('handle_new_user_for_id', { user_id: userId });
           return loadUserProfile(client, userId, true); 
         } catch(rpcError) {
           console.error("Erro ao chamar RPC handle_new_user_for_id:", rpcError);
           toast({ title: "Falha na Sincronização", description: "Não foi possível criar seu perfil público. Contate o suporte.", variant: "destructive" });
           if (client) await client.auth.signOut().catch(console.error);
           clearAllAppData();
           return null;
         }
      } else {
         toast({ title: "Falha na Sincronização", description: "Não foi possível encontrar ou criar seu perfil. Contate o suporte.", variant: "destructive" });
         if (client) await client.auth.signOut().catch(console.error);
         clearAllAppData();
         return null;
      }
    }
    return null;
  }, [toast, clearAllAppData]);

  const initializeApp = useCallback(async (client, fetchAllCurrentUserDataCallback) => {
    if (!client) {
      toast({ title: "Erro de Configuração", description: "Cliente Supabase não inicializado.", variant: "destructive", duration: Infinity });
      setLoading(false);
      setAppInitialized(true);
      return;
    }
    
    if (initializationInProgressRef.current) {
      return;
    }
    
    initializationInProgressRef.current = true;
    isFirstLoadAuthEventRef.current = true;
    setLoading(true);
    
    try {
      await syncAdminUser(initialAdminUser, client, toast, (isAuthErr) => handleLogout(false, isAuthErr)); 

      const { data: { session }, error: sessionError } = await client.auth.getSession();
      
      if (sessionError) {
        console.error("Erro ao buscar sessão:", sessionError)
        toast({ title: "Erro ao buscar sessão", description: sessionError.message, variant: "destructive" });
      }

      let userProfile = null;
      if (session?.user?.id) {
        userProfile = await loadUserProfile(client, session.user.id);
        if (userProfile && userProfile.email === 'moesio.diogo@niceplanet.com.br') {
          await ensureAdminRoleForCurrentUser(client, userProfile, toast, (isAuthErr) => handleLogout(false, isAuthErr));
          userProfile = await loadUserProfile(client, session.user.id);
        }
      } else {
         console.log("Nenhuma sessão ativa encontrada na inicialização.");
      }
      
      if (userProfile && userProfile.id) {
          setCurrentUser(userProfile);
          if (fetchAllCurrentUserDataCallback) await fetchAllCurrentUserDataCallback(client, userProfile);
      } else {
          clearAllAppData();
      }
    } catch (error) {
      console.error("Erro durante inicialização:", error);
      clearAllAppData();
    } finally {
      setLoading(false);
      setAppInitialized(true);
      isFirstLoadAuthEventRef.current = false;
      initializationInProgressRef.current = false;
    }
  }, [toast, loadUserProfile, clearAllAppData, handleLogout, setLoading]);

  useEffect(() => {
    if (!supabaseClient || appInitialized || initializationInProgressRef.current) {
      return;
    }

    initializeApp(supabaseClient, null);

    const { data: authListener } = supabaseClient.auth.onAuthStateChange(
      async (event, session) => {
        if (authStateChangeInProgressRef.current || initializationInProgressRef.current) {
          console.log("Auth event ignored, another one in progress:", event);
          return;
        }
        authStateChangeInProgressRef.current = true;
        console.log("Auth event received:", event, session);

        try {
          if (event === 'SIGNED_IN' || (event === 'INITIAL_SESSION' && session)) {
            if (session?.user?.id) {
              if (!currentUser || currentUser.id !== session.user.id) {
                setLoading(true);
                let userProfile = await loadUserProfile(supabaseClient, session.user.id);
                if (userProfile && userProfile.email === 'moesio.diogo@niceplanet.com.br') {
                  await ensureAdminRoleForCurrentUser(supabaseClient, userProfile, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                  userProfile = await loadUserProfile(supabaseClient, session.user.id); 
                }

                if (userProfile && userProfile.id) {
                  setCurrentUser(userProfile);
                  resetInactivityTimer();
                } else {
                  clearAllAppData(); 
                }
                setLoading(false);
              }
            } else if (event === 'INITIAL_SESSION' && !session) {
              clearAllAppData();
              setLoading(false);
            }
          } else if (event === 'SIGNED_OUT') {
            clearAllAppData();
            setLoading(false);
            if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
          } else if (event === 'USER_UPDATED' && session?.user?.id) {
            if (currentUser && currentUser.id === session.user.id) {
              setLoading(true);
              const userProfile = await loadUserProfile(supabaseClient, session.user.id);
              if (userProfile) {
                setCurrentUser(userProfile);
              }
              setLoading(false);
            }
          } else if (event === 'TOKEN_REFRESHED') {
             if (session?.user?.id) {
               if (!currentUser || currentUser.id !== session.user.id) {
                 setLoading(true);
                 const userProfile = await loadUserProfile(supabaseClient, session.user.id);
                 if (userProfile && userProfile.id) {
                   setCurrentUser(userProfile);
                 } else {
                   clearAllAppData();
                 }
                 setLoading(false);
               }
             } else {
                console.warn("TOKEN_REFRESHED event, but no session or user ID. Forcing logout due to potential invalid token.");
                handleLogout(false, true);
             }
          }
        } catch (error) {
          console.error("Error processing auth state change:", event, error);
        } finally {
          authStateChangeInProgressRef.current = false;
        }
      }
    );
    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [supabaseClient, initializeApp, loadUserProfile, resetInactivityTimer, toast, currentUser, clearAllAppData, appInitialized, setLoading, setCurrentUser, handleLogout]);

  return { 
    currentUser, 
    setCurrentUser, 
    appInitialized, 
    handleLogout, 
    loadUserProfile, 
    initializeApp,
    isFirstLoadAuthEventRef,
    clearAllAppData
  };
};