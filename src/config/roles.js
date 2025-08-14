export const ROLES = {
  ADMIN: 'Admin',
  DIRETOR: 'Diretor', // Novo cargo
  GERENTE: 'Gerente',
  RH: 'RH',
  COLABORADOR: 'Colaborador',
  SUSTENTABILIDADE: 'Sustentabilidade',
  DADOS: 'Dados',
  TI: 'TI',
  MARKETING: 'Marketing',
  GESTOR: 'Gestor',
  FINANCEIRO: 'Financeiro',
  CONFORMIDADE: 'Conformidade',
};

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: {
    canManageUsers: true,
    canApproveRequests: true,
    canPostNews: true,
    canManageFaq: true,
    canResetPasswords: true,
    canDeleteUsers: true,
  },
  [ROLES.DIRETOR]: { // Diretor com permissões de Admin
    canManageUsers: true,
    canApproveRequests: true,
    canPostNews: true,
    canManageFaq: true,
    canResetPasswords: true,
    canDeleteUsers: true,
  },
  [ROLES.GERENTE]: { // Gerente com permissões de Admin
    canManageUsers: true, 
    canApproveRequests: true,
    canPostNews: true, 
    canManageFaq: true,
    canResetPasswords: true,
    canDeleteUsers: true,
  },
  [ROLES.RH]: {
    canManageUsers: false, 
    canApproveRequests: true,
    canPostNews: true,
    canManageFaq: true,
    canResetPasswords: false,
  },
  [ROLES.COLABORADOR]: {
    canManageUsers: false,
    canApproveRequests: false,
    canPostNews: false,
    canManageFaq: false,
    canResetPasswords: false,
  },
  [ROLES.SUSTENTABILIDADE]: {
    canManageUsers: false,
    canApproveRequests: false,
    canPostNews: false,
    canManageFaq: false,
    canResetPasswords: false,
  },
  [ROLES.TI]: { // TI também pode precisar resetar senhas em alguns cenários
    canManageUsers: false,
    canApproveRequests: false,
    canPostNews: false,
    canManageFaq: false,
    canResetPasswords: true, // Ajustar conforme necessidade
  },
  [ROLES.MARKETING]: {
    canManageUsers: false,
    canApproveRequests: false,
    canPostNews: false,
    canManageFaq: false,
    canResetPasswords: false,
  },
  [ROLES.GESTOR]: {
    canManageUsers: false,
    canApproveRequests: false,
    canPostNews: false,
    canManageFaq: false,
    canResetPasswords: false,
  },
  [ROLES.FINANCEIRO]: {
    canManageUsers: false,
    canApproveRequests: false,
    canPostNews: false,
    canManageFaq: false,
    canResetPasswords: false,
  },
  [ROLES.CONFORMIDADE]: {
    canManageUsers: false,
    canApproveRequests: false,
    canPostNews: false,
    canManageFaq: false,
    canResetPasswords: false,
  },
};

// Função para verificar se o usuário tem uma determinada permissão
export const hasPermission = (userRole, permission) => {
  if (!userRole || !ROLE_PERMISSIONS[userRole]) {
    return false;
  }
  return !!ROLE_PERMISSIONS[userRole][permission];
};


export const getRoleBasedOnEmail = (email) => {
  if (email === 'moesio.diogo@niceplanet.com.br') return ROLES.ADMIN;
  // Adicionar lógicas para Diretor e Gerente se houver padrões de e-mail
  if (email.endsWith('@rh.niceplanet.com.br')) return ROLES.RH;
  return ROLES.COLABORADOR; 
};