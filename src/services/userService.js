
import { ROLES, getRoleBasedOnEmail } from '@/config/roles';
import { uploadFileToSupabase, invokeAdminOperation } from '@/lib/appUtils';

export const handleLogin = async (supabase, email, password, setCurrentUser, setActiveSection, toastFn, setUsersState, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido para login.", variant: "destructive" });
    return false;
  }
  const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

  if (signInError) {
    toastFn({ title: "Erro de Autenticação", description: signInError.message, variant: "destructive" });
    return false;
  }
  
  if (authData.user) {
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !userProfile) {
      await supabase.auth.signOut().catch(console.error); 
      toastFn({ title: "Login Falhou", description: profileError?.message || "Perfil não encontrado ou não sincronizado.", variant: "destructive" });
      return false;
    }

    if (userProfile.status !== 'approved') {
        await supabase.auth.signOut().catch(console.error);
        toastFn({ title: "Login Falhou", description: "Sua conta ainda está aguardando aprovação ou foi rejeitada.", variant: "destructive" });
        return false;
    }
    
    setCurrentUser(userProfile);
    localStorage.setItem('currentUser', JSON.stringify(userProfile));
    setActiveSection('home');
    toastFn({ title: "Login Bem-Sucedido!", description: `Bem-vindo(a) de volta, ${userProfile.full_name}!` });
    
    if (setUsersState) {
      const { data: allUsersData, error: allUsersError } = await supabase.from('users').select('*');
      if (allUsersError) {
        toastFn({ title: "Erro ao buscar usuários", description: allUsersError.message, variant: "destructive" });
        if (allUsersError.message.includes("JWT") && logoutFn) logoutFn(true);
      } else {
        setUsersState(allUsersData || []);
      }
    }
    return userProfile;
  } else {
    toastFn({ title: "Login Falhou", description: "E-mail ou senha incorretos.", variant: "destructive" });
    return false;
  }
};

export const handleRegisterRequest = async (supabase, newUserData, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido para registro.", variant: "destructive" });
    return { success: false };
  }

  const { data: existingUserAuth, error: existingUserAuthError } = await supabase
    .from('users')
    .select('email, id')
    .eq('email', newUserData.email)
    .maybeSingle();

  if (existingUserAuthError && existingUserAuthError.code !== 'PGRST116') { 
    toastFn({ title: "Erro ao Verificar E-mail", description: existingUserAuthError.message, variant: "destructive" });
    return { success: false };
  }

  if (existingUserAuth) {
    toastFn({ title: "E-mail Já Cadastrado", description: "Este endereço de e-mail já está em uso. Por favor, utilize outro ou tente fazer login.", variant: "destructive" });
    return { success: false };
  }
  
  let finalRoleToSubmit = newUserData.role; 
  const roleDeterminedByEmail = getRoleBasedOnEmail(newUserData.email);

  if (newUserData.email === 'moesio.diogo@niceplanet.com.br') {
    finalRoleToSubmit = ROLES.ADMIN;
  } 
  else if (newUserData.role === ROLES.ADMIN || newUserData.role === ROLES.DIRETOR || newUserData.role === ROLES.GERENTE) {
    finalRoleToSubmit = ROLES.COLABORADOR; 
    toastFn({ title: "Cargo Ajustado", description: `Solicitações para ${newUserData.role} são revisadas. Seu cadastro inicial será como Colaborador.`, variant: "default"});
  }
  else if (roleDeterminedByEmail !== ROLES.COLABORADOR && newUserData.role === ROLES.COLABORADOR) {
     finalRoleToSubmit = roleDeterminedByEmail;
  }

  let avatarPublicUrl = newUserData.avatarUrl; 
  if (newUserData.avatarFile) { 
    const uploadResult = await uploadFileToSupabase(supabase, newUserData.avatarFile, 'avatars', null, toastFn); 
    if (uploadResult.success && uploadResult.url) {
        avatarPublicUrl = uploadResult.url;
    } else if (newUserData.avatarFile) {
        toastFn({ title: "Erro no Upload do Avatar", description: `Não foi possível fazer o upload da imagem de perfil: ${uploadResult.error?.message || 'Erro desconhecido'}. Tente novamente ou prossiga sem foto.`, variant: "default" });
    }
  }

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: newUserData.email,
    password: newUserData.password,
    options: {
      data: {
        full_name: newUserData.fullName,
        role: finalRoleToSubmit, 
        avatar_url: avatarPublicUrl, 
        status: 'pending' 
      }
    }
  });

  if (signUpError) {
    toastFn({ title: "Erro no Cadastro (Auth)", description: signUpError.message, variant: "destructive" });
    if (signUpError.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  }

  if (signUpData.user) {
    
    const { error: rpcErrorPublicUser } = await supabase.rpc('handle_new_user_for_id', { user_id: signUpData.user.id });
    if (rpcErrorPublicUser) {
        console.error("Erro ao chamar RPC handle_new_user_for_id após signUp:", rpcErrorPublicUser);
        toastFn({ title: "Erro Pós-Cadastro", description: "Falha ao sincronizar perfil público. Contate o suporte.", variant: "destructive" });
        return { success: false };
    } else {
        toastFn({ title: "Solicitação Enviada", description: "Seu cadastro foi enviado para aprovação." });
    }

    const { data: adminUsersToNotify, error: adminError } = await supabase
      .from('users')
      .select('id')
      .in('role', [ROLES.ADMIN, ROLES.GERENTE, ROLES.DIRETOR]) 
      .eq('status', 'approved');

    if (adminError || !adminUsersToNotify || adminUsersToNotify.length === 0) {
      console.error("Erro ao buscar admins/gerentes/diretores para notificação ou nenhum encontrado/aprovado:", adminError);
    } else {
      const notificationMessage = `Nova solicitação de cadastro de ${newUserData.fullName} (${newUserData.email}). Cargo solicitado: ${newUserData.role}, Cargo atribuído: ${finalRoleToSubmit}. Aprove ou rejeite no Painel Admin.`;
      const notificationType = 'new_user_pending';
      const notificationLink = '/admin?tab=pendingUsers';

      for (const adminUser of adminUsersToNotify) {
        const { error: rpcError } = await supabase.rpc('create_admin_system_notification', {
          target_user_id: adminUser.id,
          notification_message: notificationMessage,
          notification_type: notificationType,
          notification_link_to: notificationLink
        });

        if (rpcError) {
          console.error(`Erro ao criar notificação para admin ${adminUser.id} via RPC:`, rpcError);
        } else {
          console.log(`Notificação de novo usuário pendente criada para admin/gestor ${adminUser.id}`);
        }
      }
    }
    return { success: true };
  } else {
     toastFn({ title: "Erro no Cadastro", description: "Não foi possível criar o usuário no sistema de autenticação.", variant: "destructive" });
     return { success: false };
  }
};

export const handleApproveUser = async (supabase, userId, toastFn, logoutFn) => {
  const { data, error } = await invokeAdminOperation(supabase, 'approveUser', { userId }, toastFn, logoutFn);
  if (!error && data && data.success) {
    toastFn({ title: "Usuário Aprovado", description: `Usuário agora tem acesso.` });
    return { success: true, error: null };
  }
  return { success: false, error };
};

export const handleRejectUser = async (supabase, userId, toastFn, logoutFn) => {
  const { data, error } = await invokeAdminOperation(supabase, 'rejectUser', { userId }, toastFn, logoutFn);
   if (!error && data && data.success) {
    toastFn({ title: "Usuário Rejeitado", description: `Solicitação de usuário foi rejeitada e removida.`, variant: "default" });
    return { success: true, error: null };
  }
  return { success: false, error };
};

export const handleDeleteUserByAdmin = async (supabase, userId, toastFn, logoutFn) => {
  const { data, error } = await invokeAdminOperation(supabase, 'deleteUserByAdmin', { userId }, toastFn, logoutFn);
  if (!error && data && data.success) {
    toastFn({ title: "Usuário Excluído", description: `O usuário foi excluído com sucesso.` });
    return { success: true, error: null };
  }
  return { success: false, error: error || data?.error };
};

export const handleUpdateUserProfile = async (supabase, updatedProfileData, avatarFile, currentUser, setCurrentUser, toastFn, logoutFn) => {
  if (!supabase || !currentUser || !currentUser.id) {
    toastFn({ title: "Erro Crítico", description: "Dados inválidos para atualizar perfil.", variant: "destructive" });
    if (logoutFn) logoutFn(true);
    return { success: false };
  }

  let newAvatarUrl = updatedProfileData.avatarUrl || currentUser.avatar_url;
  if (avatarFile) {
    const uploadResult = await uploadFileToSupabase(supabase, avatarFile, 'avatars', currentUser.id, toastFn);
    if (uploadResult.success && uploadResult.url) {
      newAvatarUrl = uploadResult.url;
    } else if (avatarFile) {
      toastFn({ title: "Erro de Upload", description: `Falha ao enviar nova foto de perfil: ${uploadResult.error?.message || 'Erro desconhecido'}. A foto anterior será mantida.`, variant: "default" });
      newAvatarUrl = currentUser.avatar_url; 
    }
  }
  
  const updatesToPublicUser = { 
    full_name: updatedProfileData.fullName || currentUser.full_name, 
    avatar_url: newAvatarUrl 
  };

  const { data: updatedUserInDb, error: publicUserError } = await supabase
    .from('users')
    .update(updatesToPublicUser)
    .eq('id', currentUser.id)
    .select()
    .single();

  if (publicUserError) {
    toastFn({ title: "Erro ao Atualizar Perfil (DB)", description: publicUserError.message, variant: "destructive" });
    if (publicUserError.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false }; 
  }
  
  if (updatedUserInDb) {
    const { error: authUpdateError } = await supabase.auth.updateUser({
        data: { 
            full_name: updatedUserInDb.full_name, 
            avatar_url: updatedUserInDb.avatar_url 
        }
    });

    if (authUpdateError) {
        console.warn("Aviso: Não foi possível atualizar metadados no Auth:", authUpdateError.message);
        toastFn({ title: "Erro ao Atualizar Autenticação", description: `Falha ao sincronizar com autenticação: ${authUpdateError.message}. Por favor, tente relogar.`, variant: "destructive" });
        if (authUpdateError.message.includes("JWT") && logoutFn) logoutFn(true);
        return { success: false };
    }
    
    toastFn({ title: "Perfil Atualizado", description: "Suas informações foram salvas e sincronizadas!" });
    setCurrentUser(updatedUserInDb); 
    localStorage.setItem('currentUser', JSON.stringify(updatedUserInDb));
    return { success: true };
  } else {
    toastFn({ title: "Erro ao Atualizar Perfil", description: "Não foi possível obter os dados atualizados do usuário.", variant: "destructive" });
    return { success: false };
  }
};

export const handleUpdateUserByAdmin = async (supabase, updatedUserData, avatarFile, toastFn, logoutFn) => {
  let newAvatarUrl = updatedUserData.avatarUrl;
  if (avatarFile) {
    const uploadResult = await uploadFileToSupabase(supabase, avatarFile, 'avatars', updatedUserData.id, toastFn);
    if (uploadResult.success && uploadResult.url) {
      newAvatarUrl = uploadResult.url;
    } else if (avatarFile) {
      toastFn({ title: "Erro de Upload (Admin)", description: `Falha ao enviar nova foto de perfil para o usuário: ${uploadResult.error?.message || 'Erro desconhecido'}. A foto anterior será mantida.`, variant: "default" });
      newAvatarUrl = updatedUserData.avatarUrl; 
    }
  }

  const payloadForEdgeFunction = {
    userId: updatedUserData.id,
    fullName: updatedUserData.fullName,
    email: updatedUserData.email,
    role: updatedUserData.role,
    avatarUrl: newAvatarUrl, 
    password: updatedUserData.password || undefined, 
  };
  
  const { data, error } = await invokeAdminOperation(supabase, 'updateUserByAdmin', payloadForEdgeFunction, toastFn, logoutFn);
  if (!error && data && data.success) {
    toastFn({ title: "Usuário Atualizado", description: `Dados de ${payloadForEdgeFunction.fullName} atualizados!` });
    return { success: true };
  } else {
     console.error("Erro detalhado em handleUpdateUserByAdmin:", error || data?.error);
     return { success: false };
  }
};

export const ensureAdminRoleForCurrentUser = async (supabase, currentUser, toastFn, logoutFn) => {
  if (!supabase || !currentUser || !currentUser.id || currentUser.email !== 'moesio.diogo@niceplanet.com.br') {
    return;
  }

  if (currentUser.role !== ROLES.ADMIN) {
    console.warn(`Usuário ${currentUser.email} está logado mas não tem cargo Admin na tabela public.users. Tentando corrigir...`);
    const payload = {
      userId: currentUser.id,
      role: ROLES.ADMIN,
    };
    const { error } = await invokeAdminOperation(supabase, 'ensureAdminRole', payload, toastFn, logoutFn);
    if (error) {
      toastFn({ title: "Falha ao Sincronizar Cargo Admin", description: `Não foi possível atualizar seu cargo para Admin: ${error.message}. Contate o suporte.`, variant: "destructive" });
    } else {
      toastFn({ title: "Cargo Admin Sincronizado", description: "Seu cargo foi atualizado para Admin. Pode ser necessário recarregar os dados.", variant: "default" });
    }
  }
};
