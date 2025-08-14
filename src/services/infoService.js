
export const fetchInfoItems = async (supabase, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido.", variant: "destructive" });
    return { success: false, data: [] };
  }
  const { data, error } = await supabase.from('info_items').select('*').order('category').order('title');
  if (error) {
    toastFn({ title: "Erro ao buscar informativos", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false, data: [] };
  }
  return { success: true, data };
};

export const createInfoItem = async (supabase, itemData, toastFn, logoutFn) => {
  if (!supabase) return { success: false };
  const { error } = await supabase.from('info_items').insert([itemData]);
  if (error) {
    toastFn({ title: "Erro ao criar informativo", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  }
  toastFn({ title: "Sucesso!", description: "Informativo criado." });
  return { success: true };
};

export const updateInfoItem = async (supabase, itemId, itemData, toastFn, logoutFn) => {
  if (!supabase) return { success: false };
  const { error } = await supabase.from('info_items').update(itemData).eq('id', itemId);
  if (error) {
    toastFn({ title: "Erro ao atualizar informativo", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  }
  toastFn({ title: "Sucesso!", description: "Informativo atualizado." });
  return { success: true };
};

export const deleteInfoItem = async (supabase, itemId, toastFn, logoutFn) => {
  if (!supabase) return { success: false };
  const { error } = await supabase.from('info_items').delete().eq('id', itemId);
  if (error) {
    toastFn({ title: "Erro ao excluir informativo", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  }
  toastFn({ title: "Sucesso!", description: "Informativo excluído." });
  return { success: true };
};

export const seedInitialInfoItems = async (supabase, toastFn, logoutFn) => {
    const initialItems = [
        { category: "Políticas da Empresa", title: "Código de Conduta", description: "Nosso compromisso com a ética e integridade.", link_url: "#" },
        { category: "Políticas da Empresa", title: "Política de Privacidade", description: "Como tratamos e protegemos seus dados.", link_url: "#" },
        { category: "Políticas da Empresa", title: "Regulamento Interno", description: "Diretrizes e normas para o ambiente de trabalho.", link_url: "#" },
        { category: "Políticas da Empresa", title: "Política de Segurança da Informação", description: "Protegendo nossos ativos de informação.", link_url: "#" },
        { category: "Compliance", title: "Guia LGPD", description: "Entenda a Lei Geral de Proteção de Dados.", link_url: "#" },
        { category: "Compliance", title: "Normas ISO 9001", description: "Padrões de qualidade que seguimos.", link_url: "#" },
        { category: "Compliance", title: "Relatórios de Auditoria Interna", description: "Transparência em nossos processos.", link_url: "#" },
        { category: "Compliance", title: "Canal de Denúncias", description: "Um canal seguro para relatar irregularidades.", link_url: "#" },
        { category: "Procedimentos Operacionais", title: "Manual do Colaborador", description: "Tudo que você precisa saber para começar.", link_url: "#" },
        { category: "Procedimentos Operacionais", title: "Fluxos de Trabalho Padrão", description: "Otimizando nossos processos diários.", link_url: "#" },
        { category: "Procedimentos Operacionais", title: "Protocolos de Segurança do Trabalho", description: "Garantindo um ambiente de trabalho seguro.", link_url: "#" },
        { category: "Procedimentos Operacionais", title: "Guias de Processos Internos", description: "Documentação detalhada de nossas operações.", link_url: "#" },
        { category: "Treinamentos e Desenvolvimento", title: "Plataforma de Cursos Obrigatórios", description: "Acesse seus treinamentos essenciais.", link_url: "#" },
        { category: "Treinamentos e Desenvolvimento", title: "Calendário de Capacitações", description: "Fique por dentro dos próximos treinamentos.", link_url: "#" },
        { category: "Treinamentos e Desenvolvimento", title: "Programas de Certificação", description: "Invista em sua carreira com nossas certificações.", link_url: "#" },
        { category: "Treinamentos e Desenvolvimento", title: "Recursos de Desenvolvimento de Carreira", description: "Ferramentas para o seu crescimento profissional.", link_url: "#" },
    ];

    const { error } = await supabase.from('info_items').insert(initialItems);

    if (error) {
        toastFn({ title: "Erro ao popular dados", description: error.message, variant: "destructive" });
        if (error.message.includes("JWT") && logoutFn) logoutFn(true);
        return { success: false };
    }

    toastFn({ title: "Sucesso!", description: "Informativos iniciais cadastrados." });
    return { success: true };
};
