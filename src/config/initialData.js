export const initialAdminUser = {
  id: 'admin001',
  email: 'moesio.diogo@niceplanet.com.br',
  password: 'admin189230',
  fullName: 'Moesio Lorran Almeida Diogo',
  role: 'Admin',
  status: 'approved',
  avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde' 
};

export const initialUser = {
  id: 'user001',
  email: 'colaborador@niceplanet.com.br',
  password: 'colaborador',
  fullName: 'Colaborador Padrão',
  role: 'Colaborador',
  status: 'approved',
  avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2'
};

export const initialNewsItems = [
  { 
    id: 'news1', 
    title: "Bem-vindo à Nova Intranet NicePlanet!", 
    date: "2025-06-13", 
    category: "Comunicados", 
    excerpt: "Estamos muito felizes em lançar nossa nova plataforma de comunicação interna...",
    content: "Estamos muito felizes em lançar nossa nova plataforma de comunicação interna, a Intranet NicePlanet! Explore todas as funcionalidades e mantenha-se conectado.", 
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c7da", 
    author: "Diretoria" 
  },
  { 
    id: 'news2', 
    title: "Novas Diretrizes para Trabalho Remoto", 
    date: "2025-06-10", 
    category: "Políticas RH", 
    excerpt: "Confira as atualizações em nossa política de home office...",
    content: "Para melhor nos adaptarmos aos novos modelos de trabalho, atualizamos nossas diretrizes para o trabalho remoto. Acesse a seção de Informativos para o documento completo.", 
    image: "https://images.unsplash.com/photo-1586953208448-3151cf79478b", 
    author: "Recursos Humanos" 
  },
];

export const initialFaqItems = [
    { id: 'faq1', question: "Como acesso meu e-mail corporativo?", answer: "Você pode acessar seu e-mail através do link 'E-mail Corporativo' na seção de Aplicativos ou diretamente em outlook.office.com." },
    { id: 'faq2', question: "Como solicito férias?", answer: "Vá para 'Meu Perfil', clique em 'Minhas Solicitações' e preencha o formulário de solicitação de férias." },
    { id: 'faq3', question: "Onde encontro o regulamento interno da empresa?", answer: "O regulamento interno e outras políticas estão disponíveis na seção 'Informativos', sob 'Políticas da Empresa'." },
];