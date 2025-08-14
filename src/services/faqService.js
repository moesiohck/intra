export const handleCreateFaq = async (supabase, newFaqData, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido para criar FAQ.", variant: "destructive" });
    return { success: false };
  }
  if (!newFaqData.question || !newFaqData.answer) {
    toastFn({ title: "Erro", description: "Pergunta e resposta são obrigatórias.", variant: "destructive" });
    return { success: false };
  }
  const { error } = await supabase.from('faq_items').insert([newFaqData]);
  if (error) {
    toastFn({ title: "Erro ao Criar FAQ", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    toastFn({ title: "FAQ Criado", description: "Novo item de FAQ adicionado!" });
    return { success: true };
  }
};

export const handleDeleteFaq = async (supabase, faqId, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido para excluir FAQ.", variant: "destructive" });
    return { success: false };
  }
  const { error } = await supabase.from('faq_items').delete().eq('id', faqId);
  if (error) {
    toastFn({ title: "Erro ao Excluir FAQ", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    toastFn({ title: "FAQ Excluído", description: "Item de FAQ removido." });
    return { success: true };
  }
};