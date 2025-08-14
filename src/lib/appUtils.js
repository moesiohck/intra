
import { toast as uiToast } from '@/components/ui/use-toast';

export const invokeAdminOperation = async (supabase, operation, payload, toastFn, logoutFn) => {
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

  const { data, error } = await supabase.functions.invoke('admin-user-operations', {
    body: JSON.stringify({ operation, payload })
  });

  if (error) {
    console.error(`Erro ao invocar Edge Function (${operation}):`, error);
    const errorMessage = error.message || "Falha na operação administrativa.";
    toastFn({ title: `Erro em: ${operation}`, description: errorMessage, variant: "destructive" });
    
    const isAuthError = (error.context?.response?.status === 401 || error.context?.response?.status === 403) ||
                        (typeof errorMessage === 'string' && (
                            errorMessage.toLowerCase().includes("jwt") ||
                            errorMessage.toLowerCase().includes("session") ||
                            errorMessage.toLowerCase().includes("auth session missing")
                        ));

    if (isAuthError && logoutFn) {
      logoutFn(true);
    }
    return { data: null, error };
  }
  if (data && data.error) {
    console.error(`Erro retornado pela Edge Function (${operation}):`, data.error);
    const errorMessage = typeof data.error === 'string' ? data.error : (data.error.message || "Erro desconhecido na Edge Function.");
    toastFn({ title: `Erro em: ${operation}`, description: errorMessage, variant: "destructive" });
     if (typeof errorMessage === 'string' && (errorMessage.toLowerCase().includes("jwt") || errorMessage.toLowerCase().includes("session") || errorMessage.toLowerCase().includes("auth session missing"))) {
      if (logoutFn) logoutFn(true);
    }
    return { data: null, error: data.error };
  }
  return { data, error: null };
};

export const uploadFileToSupabase = async (supabase, file, bucketName, userIdForPath = null, toastFn = uiToast) => {
  if (!file) return { success: false, url: null, error: { message: "No file provided." } };

  const fileExt = file.name.split('.').pop();
  const fileName = userIdForPath ? `${userIdForPath}/${Date.now()}.${fileExt}` : `${Date.now()}.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from(bucketName)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true, 
    });

  if (error) {
    console.error(`Error uploading file to ${bucketName}:`, error);
    toastFn({ title: "Erro de Upload", description: `Falha ao enviar arquivo para ${bucketName}: ${error.message}`, variant: "destructive" });
    return { success: false, url: null, error };
  }
  
  const { data: publicUrlData } = supabase.storage.from(bucketName).getPublicUrl(data.path);
  return { success: true, url: publicUrlData.publicUrl, error: null };
};
