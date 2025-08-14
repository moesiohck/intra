
import { convertToDateTimeWithSaoPauloTimezone } from '@/services/appDataService';

export const handleCreateEvent = async (supabase, newEventData, currentUser, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido.", variant: "destructive" });
    return { success: false };
  }
  if (!newEventData.title || !newEventData.start_time || !newEventData.end_time) {
    toastFn({ title: "Erro", description: "Título, data/hora de início e fim são obrigatórios.", variant: "destructive" });
    return { success: false };
  }

  const startTimeWithTz = convertToDateTimeWithSaoPauloTimezone(newEventData.start_time);
  const endTimeWithTz = convertToDateTimeWithSaoPauloTimezone(newEventData.end_time);

  if (!startTimeWithTz || !endTimeWithTz) {
    toastFn({ title: "Erro de Validação", description: "Datas de início ou fim inválidas. Verifique o formato.", variant: "destructive" });
    return { success: false };
  }
  
  if (new Date(endTimeWithTz) <= new Date(startTimeWithTz)) {
    toastFn({ title: "Erro de Validação", description: "A data/hora de término deve ser posterior à data/hora de início.", variant: "destructive" });
    return { success: false };
  }

  const eventItem = {
    ...newEventData,
    start_time: startTimeWithTz,
    end_time: endTimeWithTz,
    created_by_user_id: currentUser.id,
    created_by_user_name: currentUser.full_name,
    attendees_emails: newEventData.attendees_emails,
    attendees_roles: newEventData.attendees_roles,
  };
  
  delete eventItem.id;

  const { error } = await supabase.from('events').insert([eventItem]);
  if (error) {
    toastFn({ title: "Erro ao Criar Evento", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    toastFn({ title: "Evento Criado", description: "Novo evento adicionado ao calendário!" });
    return { success: true };
  }
};

export const handleUpdateEvent = async (supabase, eventData, toastFn, logoutFn) => {
  if (!supabase || !eventData.id) {
    toastFn({ title: "Erro Crítico", description: "Dados inválidos para atualizar evento.", variant: "destructive" });
    return { success: false };
  }
  if (!eventData.title || !eventData.start_time || !eventData.end_time) {
    toastFn({ title: "Erro", description: "Título, data/hora de início e fim são obrigatórios.", variant: "destructive" });
    return { success: false };
  }

  const startTimeWithTz = convertToDateTimeWithSaoPauloTimezone(eventData.start_time);
  const endTimeWithTz = convertToDateTimeWithSaoPauloTimezone(eventData.end_time);

  if (!startTimeWithTz || !endTimeWithTz) {
    toastFn({ title: "Erro de Validação", description: "Datas de início ou fim inválidas para atualização.", variant: "destructive" });
    return { success: false };
  }
  
  if (new Date(endTimeWithTz) <= new Date(startTimeWithTz)) {
    toastFn({ title: "Erro de Validação", description: "A data/hora de término deve ser posterior à data/hora de início.", variant: "destructive" });
    return { success: false };
  }
  
  const updatedEventItem = {
    ...eventData,
    start_time: startTimeWithTz,
    end_time: endTimeWithTz,
    attendees_emails: eventData.attendees_emails,
    attendees_roles: eventData.attendees_roles,
  };
  delete updatedEventItem.id; 

  const { error } = await supabase
    .from('events')
    .update(updatedEventItem)
    .eq('id', eventData.id);

  if (error) {
    toastFn({ title: "Erro ao Atualizar Evento", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    toastFn({ title: "Evento Atualizado", description: "Evento modificado com sucesso!" });
    return { success: true };
  }
};


export const handleDeleteEvent = async (supabase, eventId, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido.", variant: "destructive" });
    return { success: false };
  }
  const { error } = await supabase.from('events').delete().eq('id', eventId);
  if (error) {
    toastFn({ title: "Erro ao Excluir Evento", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    toastFn({ title: "Evento Excluído", description: "Evento removido do calendário." });
    return { success: true };
  }
};
