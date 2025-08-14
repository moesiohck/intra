export const handleUpdateSupportTicketStatus = async (supabase, ticketId, newStatus, solutionNotes, priority, assignedTo, toastFn, logoutFn) => {
  if(!supabase) {
    toastFn({title: "Erro Crítico", description: "Cliente Supabase não fornecido.", variant: "destructive"});
    return { success: false };
  }

  const updatePayload = { 
    status: newStatus, 
    solution_notes: solutionNotes || null,
    priority: priority,
    assigned_to: assignedTo || null, 
  };

  if (newStatus === 'Resolvido' || newStatus === 'Fechado') {
    updatePayload.resolved_at = new Date().toISOString();
  }
  
  const { data: updatedTicket, error } = await supabase
    .from('support_tickets')
    .update(updatePayload)
    .eq('id', ticketId)
    .select() 
    .single(); 

  if (error) {
    console.error("Erro ao atualizar chamado:", error);
    toastFn({title: "Erro ao Atualizar Chamado", description: error.message, variant: "destructive"});
    if (error.message.includes("JWT") || error.message.includes("session")) {
      if (logoutFn) logoutFn(false, true);
    }
    return { success: false };
  } else {
    toastFn({title: "Sucesso", description: "Status do chamado atualizado."});

    if (updatedTicket && updatedTicket.assigned_to && (updatedTicket.assigned_to !== (await supabase.auth.getUser()).data.user?.id)) {
      try {
        const { data: functionData, error: functionError } = await supabase.functions.invoke('notify-assigned-user', {
          body: { 
            ticketId: updatedTicket.id, 
            ticketSubject: updatedTicket.subject,
            assignedUserId: updatedTicket.assigned_to 
          }
        });
        if (functionError) throw functionError;
        if (functionData && functionData.error) throw new Error(functionData.error);
        console.log("Notificação por e-mail para usuário atribuído enviada (ou tentada).", functionData);
      } catch (emailError) {
        console.error("Erro ao tentar notificar usuário atribuído por e-mail:", emailError);
        toastFn({title: "Aviso de Notificação", description: "Chamado atualizado, mas houve um problema ao notificar o usuário atribuído por e-mail.", variant: "default"});
      }
    }
    return { success: true };
  }
};

export const handleDeleteSupportTicket = async (supabase, ticketId, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido.", variant: "destructive" });
    return { success: false };
  }
  const { error } = await supabase
    .from('support_tickets')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', ticketId);

  if (error) {
    toastFn({ title: "Erro ao Excluir Chamado", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    toastFn({ title: "Chamado Excluído", description: "O chamado foi movido para a lixeira." });
    return { success: true };
  }
};