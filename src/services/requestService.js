import { invokeAdminOperation } from '@/services/appDataService';

// Criação de nova solicitação pelo usuário comum
export const handleCreateRequest = async (supabase, newRequestData, currentUser, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({
      title: "Erro Crítico",
      description: "Cliente Supabase não fornecido para criar solicitação.",
      variant: "destructive"
    });
    return { success: false };
  }

  if (!newRequestData.description) {
    toastFn({
      title: "Erro",
      description: "Descrição é obrigatória.",
      variant: "destructive"
    });
    return { success: false };
  }

  const requestItem = {
    user_id: currentUser.id,
    user_name: currentUser.full_name,
    type: newRequestData.type,
    description: newRequestData.description,
    start_date: newRequestData.startDate || null,
    end_date: newRequestData.endDate || null,
    status: 'Pendente',
    request_date: new Date().toISOString()
  };

  const { error } = await supabase.from('user_requests').insert([requestItem]);

  if (error) {
    toastFn({
      title: "Erro ao Criar Solicitação",
      description: error.message,
      variant: "destructive"
    });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    toastFn({
      title: "Solicitação Criada",
      description: "Sua solicitação foi enviada."
    });
    return { success: true };
  }
};

// Atualização simples de status (por usuário ou aprovador)
export const handleUpdateStatus = async (supabase, requestId, status, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({
      title: "Erro Crítico",
      description: "Cliente Supabase não fornecido para atualizar status.",
      variant: "destructive"
    });
    return { success: false };
  }

  const { error } = await supabase.from('user_requests').update({ status }).eq('id', requestId);

  if (error) {
    toastFn({
      title: "Erro ao Atualizar Status",
      description: error.message,
      variant: "destructive"
    });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    toastFn({
      title: "Status Atualizado",
      description: `Solicitação ${status.toLowerCase()}.`
    });
    return { success: true };
  }
};

// Atualização por Admin via Edge Function (admin-request-operations)
export const handleUpdateByAdmin = async (supabase, requestData, toastFn, logoutFn) => {
  const { error, data } = await invokeAdminOperation(
    supabase,
    'admin-request-operations',
    { operation: 'updateRequest', payload: requestData },
    toastFn,
    logoutFn
  );

  if (!error && data?.success) {
    toastFn({
      title: "Solicitação Atualizada",
      description: "A solicitação foi atualizada com sucesso."
    });
    return { success: true };
  }

  return { success: false, error };
};

// Exclusão por Admin via Edge Function (admin-request-operations)
export const handleDeleteByAdmin = async (supabase, requestId, toastFn, logoutFn) => {
  const { error, data } = await invokeAdminOperation(
    supabase,
    'admin-request-operations',
    { operation: 'deleteRequest', payload: { requestId } },
    toastFn,
    logoutFn
  );

  if (!error && data?.success) {
    toastFn({
      title: "Solicitação Excluída",
      description: "A solicitação foi excluída com sucesso."
    });
    return { success: true };
  }

  return { success: false, error };
};
