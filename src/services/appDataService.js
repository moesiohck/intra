import { toast as uiToast } from '@/components/ui/use-toast';
import { initialAdminUser } from '@/config/initialData';

export const invokeAdminOperation = async (supabase, edgeFunctionName, body, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido.", variant: "destructive" });
    return { data: null, error: { message: "Cliente Supabase não fornecido."} };
  }
  
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData?.session) {
    toastFn({ title: "Sessão Inválida", description: "Sua sessão expirou ou é inválida. Por favor, faça login novamente.", variant: "destructive" });
    if (logoutFn) logoutFn(true); 
    return { data: null, error: { message: "Sessão inválida ou expirada." } };
  }

  const { data, error } = await supabase.functions.invoke(edgeFunctionName, {
    body: JSON.stringify(body)
  });

  if (error) {
    console.error(`Erro ao invocar Edge Function (${edgeFunctionName}):`, error);
    const errorMessage = error.message || "Falha na operação administrativa.";
    toastFn({ title: `Erro em: ${edgeFunctionName}`, description: errorMessage, variant: "destructive" });
    if (errorMessage.includes("JWT") || errorMessage.includes("session") || errorMessage.includes("Auth session missing") || error.message.includes("non-2xx status code") || error.message.includes("Edge Function returned a non-2xx status code") || error.message.includes("Refresh Token Not Found")) {
      if (logoutFn) logoutFn(true);
    }
    return { data: null, error };
  }
  if (data && data.error) {
    console.error(`Erro retornado pela Edge Function (${edgeFunctionName}):`, data.error);
    const errorMessage = typeof data.error === 'string' ? data.error : (data.error.message || "Erro desconhecido na Edge Function.");
    toastFn({ title: `Erro em: ${edgeFunctionName}`, description: errorMessage, variant: "destructive" });
     if (errorMessage.includes("JWT") || errorMessage.includes("session") || errorMessage.includes("Auth session missing") || errorMessage.includes("Refresh Token Not Found")) {
      if (logoutFn) logoutFn(true);
    }
    return { data: null, error: data.error };
  }
  return { data, error: null };
};

export const uploadFileToSupabase = async (supabase, file, bucketName, userIdForPath = null, toastFn = uiToast, onProgress = null) => {
  if (!file) {
    return { success: false, url: null, error: { message: "Nenhum arquivo fornecido" } };
  }

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = userIdForPath ? `${userIdForPath}/${Date.now()}.${fileExt}` : `${Date.now()}.${fileExt}`;
    
    if (onProgress) {
      onProgress({ loaded: 0, total: file.size }, null, null); 
    }

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true, 
      });

    if (error) {
      console.error(`Error uploading file to ${bucketName}:`, error);
      const errorMessage = error.message || 'Erro desconhecido no upload';
      
      if (onProgress) {
        onProgress(null, null, error); 
      }
      
      return { 
        success: false, 
        url: null, 
        error: { message: errorMessage } 
      };
    }
    
    if (onProgress) {
      onProgress({ loaded: file.size, total: file.size }, null, null); 
    }
    
    const { data: publicUrlData } = supabase.storage.from(bucketName).getPublicUrl(data.path);
    
    if (!publicUrlData || !publicUrlData.publicUrl) {
      const errorMessage = `Não foi possível obter a URL pública do arquivo em ${bucketName}. Verifique se o bucket é público.`;
      toastFn({ title: "Erro de URL Pública", description: errorMessage, variant: "warning" });
      return { 
        success: false, 
        url: null, 
        error: { message: errorMessage } 
      };
    }
    
    return { 
      success: true, 
      url: publicUrlData.publicUrl, 
      error: null 
    };
    
  } catch (error) {
    console.error(`Unexpected error uploading file to ${bucketName}:`, error);
    
    if (onProgress) {
      onProgress(null, null, error); 
    }
    
    return { 
      success: false, 
      url: null, 
      error: { message: error.message || 'Erro inesperado no upload' } 
    };
  }
};

export const convertToDateTimeWithSaoPauloTimezone = (dateTimeLocalString) => {
  if (!dateTimeLocalString) return null;
  try {
    const date = new Date(dateTimeLocalString);
    if (isNaN(date.getTime())) throw new Error("Invalid date time for conversion");

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}:00.000-03:00`; 
  } catch (e) {
    console.error("Failed to convert datetime to SP timezone:", e.message);
    return null;
  }
};

export const syncAdminUser = async (adminDetails, supabase, toastFn = uiToast, logoutFn) => {
  const { error } = await invokeAdminOperation(supabase, 'admin-user-operations', { operation: 'syncAdmin', payload: { adminDetails } }, (errPayload) => {
    if (adminDetails.email === initialAdminUser.email && errPayload?.description?.includes("Erro")) { 
        console.error("Erro na sincronização do admin:", errPayload.description);
    }
  }, logoutFn);
  if (error) {
     console.error("Erro na sincronização do admin:", error);
  }
};

export const fetchAllPlatformData = async (
  supabase,
  setUsers,
  setPendingUsers,
  setNewsItems,
  setUserRequests,
  setFaqItems,
  setEvents,
  setSupportTickets,
  setSystemNotifications,
  setEvolutionVideos,
  toastFn = uiToast,
  logoutFn,
  currentUser
) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não disponível para buscar dados.", variant: "destructive" });
    if (logoutFn) logoutFn(true);
    return;
  }
  if (!currentUser || !currentUser.id) {
    toastFn({ title: "Erro de Autenticação", description: "Usuário não autenticado para buscar dados.", variant: "destructive" });
    if (logoutFn) logoutFn(true);
    return;
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData?.session) {
    toastFn({ title: "Sessão Inválida", description: "Sua sessão expirou ou é inválida. Por favor, faça login novamente.", variant: "destructive" });
    if (logoutFn) logoutFn(true);
    return;
  }

  try {
    const [
      usersData,
      pendingUsersData,
      newsData,
      requestsData,
      faqData,
      eventsData,
      ticketsData,
      notificationsData,
      evolutionData
    ] = await Promise.all([
      supabase.from('users').select('*').order('created_at', { ascending: false }),
      supabase.from('users').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
      supabase.from('news_items').select('*').order('created_at', { ascending: false }),
      supabase.from('user_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('faq_items').select('*').order('category', { ascending: true }).order('created_at', { ascending: false }),
      supabase.from('events').select('*').order('start_time', { ascending: true }),
      supabase.from('support_tickets').select('*').order('created_at', { ascending: false }),
      supabase.from('user_system_notifications').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false }),
      supabase.from('evolution_videos').select('*').order('event_date', { ascending: false })
    ]);

    if (usersData.error) throw usersData.error;
    if (pendingUsersData.error) throw pendingUsersData.error;
    if (newsData.error) throw newsData.error;
    if (requestsData.error) throw requestsData.error;
    if (faqData.error) throw faqData.error;
    if (eventsData.error) throw eventsData.error;
    if (ticketsData.error) throw ticketsData.error;
    if (notificationsData.error) throw notificationsData.error;
    if (evolutionData.error) throw evolutionData.error;

    setUsers(usersData.data || []);
    setPendingUsers(pendingUsersData.data || []);
    setNewsItems(newsData.data || []);
    setUserRequests(requestsData.data || []);
    setFaqItems(faqData.data || []);
    setEvents(eventsData.data || []);
    setSupportTickets(ticketsData.data || []);
    setEvolutionVideos(evolutionData.data || []);
    
    const unreadCount = notificationsData.data ? notificationsData.data.filter(n => !n.is_read).length : 0;
    setSystemNotifications({ items: notificationsData.data || [], unreadCount, showDropdown: false });

  } catch (error) {
    console.error("Erro ao buscar todos os dados da plataforma:", error);
    toastFn({
      title: "Erro ao Carregar Dados",
      description: `Não foi possível carregar todos os dados: ${error.message}. Alguns recursos podem não funcionar.`,
      variant: "destructive",
    });
    if (error.message?.includes("JWT") || error.message?.includes("session") || error.message?.includes("Auth session missing") || error.message?.includes("Refresh Token Not Found")) {
        if(logoutFn) logoutFn(true);
    }
  }
};