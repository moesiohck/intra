import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/components/ui/use-toast';

import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import AppHeader from '@/components/layout/AppHeader';
import AppSidebar from '@/components/layout/AppSidebar';
import AppContent from '@/components/layout/AppContent';
import AppFooter from '@/components/layout/AppFooter';
import LoadingSpinner from '@/components/layout/LoadingSpinner';
import SupabaseConnectionError from '@/components/layout/SupabaseConnectionError';

import { supabase as staticSupabase } from '@/lib/supabaseClient';
import { ROLES } from '@/config/roles';
import { useAuth } from '@/hooks/useAuth';
import { useDataFetching } from '@/hooks/useDataFetching';
import { useTheme } from '@/hooks/useTheme';
import { useNotifications } from '@/hooks/useNotifications';

import * as UserService from '@/services/userService';
import * as RequestService from '@/services/requestService';
import * as NewsService from '@/services/newsService';
import * as EvolutionService from '@/services/evolutionService';

const INACTIVITY_TIMEOUT = 10 * 60 * 1000; 

const App = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  
  const [users, setUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [newsItems, setNewsItems] = useState([]);
  const [userRequests, setUserRequests] = useState([]);
  const [faqItems, setFaqItems] = useState([]);
  const [events, setEvents] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [evolutionVideos, setEvolutionVideos] = useState([]);
  
  const [loading, setLoading] = useState(true); 
  const [supabaseClient] = useState(staticSupabase);
  
  const { toast } = useToast();
  const { isDarkMode, toggleDarkMode } = useTheme();
  
  const clearAllAppDataInternal = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setEvents([]);
    setNewsItems([]);
    setUsers([]);
    setPendingUsers([]);
    setUserRequests([]);
    setFaqItems([]);
    setSupportTickets([]);
    setEvolutionVideos([]);
    setSystemNotifications({ items: [], unreadCount: 0, showDropdown: false });
    setActiveSection('home');
    setShowRegister(false);
  }, []);

  const { 
    currentUser, 
    setCurrentUser, 
    appInitialized, 
    handleLogout, 
    initializeApp,
    isFirstLoadAuthEventRef,
  } = useAuth(supabaseClient, toast, setLoading, clearAllAppDataInternal, INACTIVITY_TIMEOUT);

  const { 
    systemNotifications, 
    setSystemNotifications, 
    handleSystemNotificationClick, 
    handleClearReadNotifications,
    notificationsButtonRef,
    notificationsDropdownRef 
  } = useNotifications(supabaseClient, currentUser, setActiveSection, toast, () => fetchAllCurrentUserDataWrapper(supabaseClient, currentUser));


  const { fetchAllCurrentUserData } = useDataFetching(
    supabaseClient, 
    setUsers, 
    setPendingUsers, 
    setNewsItems, 
    setUserRequests, 
    setFaqItems, 
    setEvents, 
    setSupportTickets, 
    setSystemNotifications, 
    setEvolutionVideos,
    toast, 
    (isAuthErr) => handleLogout(false, isAuthErr)
  );
  
  async function fetchAllCurrentUserDataWrapper(client, forUser) {
    if (client && forUser && forUser.id) {
      setLoading(true);
      try {
        await fetchAllCurrentUserData(client, forUser);
      } catch (error) {
          console.error("Erro ao buscar dados do aplicativo:", error);
          toast({
            title: "Erro de Carregamento",
            description: "Não foi possível carregar todos os dados. Tente recarregar a página.",
            variant: "destructive",
          });
      } finally {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    if (supabaseClient && currentUser && currentUser.id && appInitialized) {
      fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
    }
  }, [currentUser, appInitialized, supabaseClient]);


  const handleLoginWrapper = async (email, password) => {
    if (!supabaseClient) return;
    setLoading(true);
    isFirstLoadAuthEventRef.current = true; 
    const userProfile = await UserService.handleLogin(supabaseClient, email, password, setCurrentUser, setActiveSection, toast, setUsers, (isAuthErr) => handleLogout(false, isAuthErr));
    if (userProfile && userProfile.id) {
      await fetchAllCurrentUserDataWrapper(supabaseClient, userProfile);
    }
    isFirstLoadAuthEventRef.current = false;
    setLoading(false);
  };

  const handleRegisterRequestWrapper = async (newUser, avatarFile) => {
    if (!supabaseClient) return;
    setLoading(true);
    try {
      await UserService.handleRegisterRequest(supabaseClient, { ...newUser, avatarFile }, toast, (isAuthErr) => handleLogout(false, isAuthErr));
      setShowRegister(false); 
      if (currentUser && currentUser.id && (currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.GERENTE || currentUser.role === ROLES.DIRETOR)) { 
        await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser); 
      }
    } catch (error) {
      console.error("Erro no wrapper de registro:", error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleApproveUserWrapper = async (userId) => {
    if (!supabaseClient) return;
    setLoading(true);
    try {
      const { error } = await UserService.handleApproveUser(supabaseClient, userId, toast, (isAuthErr) => handleLogout(false, isAuthErr));
      if (!error) {
        await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
      }
    } catch (error) {
      console.error("Erro no wrapper de aprovação:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectUserWrapper = async (userId) => {
    if (!supabaseClient) return;
    setLoading(true);
    try {
      const { error } = await UserService.handleRejectUser(supabaseClient, userId, toast, (isAuthErr) => handleLogout(false, isAuthErr));
      if (!error) {
        await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
      }
    } catch (error) {
      console.error("Erro no wrapper de rejeição:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUserByAdminWrapper = async (userId) => {
    if (!supabaseClient) return;
    setLoading(true);
    try {
      const { success } = await UserService.handleDeleteUserByAdmin(supabaseClient, userId, toast, (isAuthErr) => handleLogout(false, isAuthErr));
      if (success) {
        await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
      }
    } catch (error) {
      console.error("Erro no wrapper de exclusão de usuário:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUserByAdminWrapper = async (updatedUserData, avatarFile) => {
    if (!supabaseClient) return;
    setLoading(true);
    try {
      const { success } = await UserService.handleUpdateUserByAdmin(supabaseClient, updatedUserData, avatarFile, toast, (isAuthErr) => handleLogout(false, isAuthErr));
      if (success) {
        await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
      }
    } catch (error) {
      console.error("Erro no wrapper de atualização de usuário pelo admin:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUserProfileWrapper = async (updatedProfileData, avatarFile) => {
    if (!supabaseClient || !currentUser) return { success: false };
    setLoading(true);
    let result = { success: false };
    try {
      result = await UserService.handleUpdateUserProfile(supabaseClient, updatedProfileData, avatarFile, currentUser, setCurrentUser, toast, (isAuthErr) => handleLogout(false, isAuthErr));
      if (result.success) {
        await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
      }
    } catch (error) {
      console.error("Erro no wrapper de atualização de perfil:", error);
      result = { success: false, error };
    } finally {
      setLoading(false);
    }
    return result;
  };
  
  const handleCreateRequestWrapper = async (newRequestData, setNewRequestDataCallback, setShowModalCallback) => {
    if (!supabaseClient || !currentUser) return { success: false };
    setLoading(true);
    const result = await RequestService.handleCreateRequest(supabaseClient, newRequestData, currentUser, toast, (isAuthErr) => handleLogout(false, isAuthErr));
    if (result.success) {
      await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser); 
      if (setNewRequestDataCallback) setNewRequestDataCallback({ type: 'Férias', description: '', startDate: '', endDate: '' });
      if (setShowModalCallback) setShowModalCallback(false);
    }
    setLoading(false);
    return result;
  };

  const handleCreateNewsWrapper = async (data, imageFile, setDataCallback, setShowModalCallback, onProgressCallback) => {
    if (!supabaseClient || !currentUser) return { success: false };
    setLoading(true);
    const result = await NewsService.handleCreateNews(supabaseClient, {...data, imageFile}, currentUser, toast, (isAuthErr) => handleLogout(false, isAuthErr), onProgressCallback);
    if (result.success) {
      if (setDataCallback) setDataCallback({ title: '', category: 'Geral', content: '', image_url: '', imageFile: null });
      if (setShowModalCallback) setShowModalCallback(false);
      await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
    }
    setLoading(false);
    return result;
  };

  const handleDeleteNewsWrapper = async (id) => {
    if (!supabaseClient) return { success: false };
    setLoading(true);
    const result = await NewsService.handleDeleteNews(supabaseClient, id, toast, (isAuthErr) => handleLogout(false, isAuthErr));
    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
    setLoading(false);
    return result;
  };

  const handleUploadEvolutionVideoWrapper = async (videoData, progressCallback) => {
    if (!supabaseClient || !currentUser) return { success: false };
    setLoading(true);
    const result = await EvolutionService.uploadEvolutionVideo(supabaseClient, videoData, currentUser.id, toast, progressCallback);
    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
    setLoading(false);
    return result;
  };

  const handleUpdateEvolutionVideoWrapper = async (videoId, videoData, progressCallback) => {
    if (!supabaseClient || !currentUser) return { success: false };
    setLoading(true);
    const result = await EvolutionService.updateEvolutionVideo(supabaseClient, videoId, videoData, currentUser.id, toast, progressCallback);
    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
    setLoading(false);
    return result;
  };

  const handleDeleteEvolutionVideoWrapper = async (videoId) => {
    if (!supabaseClient) return { success: false };
    setLoading(true);
    const result = await EvolutionService.deleteEvolutionVideo(supabaseClient, videoId, toast);
    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
    setLoading(false);
    return result;
  };


  const handleNotImplemented = () => {
    toast({
      title: "🚧 Funcionalidade em Desenvolvimento",
      description: "Esta área está quase pronta! Em breve você poderá usá-la. 🚀",
      duration: 3000,
    });
  };
  
  const isAdminEquivalent = currentUser?.role === ROLES.ADMIN || currentUser?.role === ROLES.GERENTE || currentUser?.role === ROLES.DIRETOR;
  const canAccessManagementDropdown = isAdminEquivalent || currentUser?.role === ROLES.RH || currentUser?.role === ROLES.TI;

  if (!appInitialized) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
        <Toaster />
      </div>
    );
  }

  if (!supabaseClient) {
    return <SupabaseConnectionError />;
  }

  if (!currentUser || !currentUser.id) {
    return (
      <>
        {showRegister ? (
          <RegisterPage onRegisterRequest={handleRegisterRequestWrapper} onShowLogin={() => setShowRegister(false)} />
        ) : (
          <LoginPage onLogin={handleLoginWrapper} onShowRegister={() => setShowRegister(true)} />
        )}
        <Toaster />
      </>
    );
  }
  
  const appState = {
    currentUser, setCurrentUser,
    users, setUsers,
    pendingUsers, setPendingUsers,
    newsItems, setNewsItems,
    userRequests, setUserRequests,
    faqItems, setFaqItems,
    events, setEvents,
    supportTickets, setSupportTickets,
    evolutionVideos, setEvolutionVideos,
    supabaseClient,
    toast,
    handleLogout,
    fetchAllCurrentUserDataWrapper,
    handleApproveUser: handleApproveUserWrapper,
    handleRejectUser: handleRejectUserWrapper,
    handleDeleteUserByAdmin: handleDeleteUserByAdminWrapper,
    handleUpdateUserByAdmin: handleUpdateUserByAdminWrapper,
    handleUpdateUserProfile: handleUpdateUserProfileWrapper,
    handleCreateRequest: handleCreateRequestWrapper,
    handleCreateNews: handleCreateNewsWrapper,
    handleDeleteNews: handleDeleteNewsWrapper,
    handleUploadEvolutionVideo: handleUploadEvolutionVideoWrapper,
    handleUpdateEvolutionVideo: handleUpdateEvolutionVideoWrapper,
    handleDeleteEvolutionVideo: handleDeleteEvolutionVideoWrapper,
    handleNotImplemented,
    loading, setLoading,
    activeSection, setActiveSection,
    isMobileMenuOpen, setIsMobileMenuOpen,
    isDarkMode, toggleDarkMode,
    systemNotifications, setSystemNotifications,
    handleSystemNotificationClick, handleClearReadNotifications,
    notificationsButtonRef, notificationsDropdownRef,
    isAdminEquivalent, canAccessManagementDropdown
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <AppHeader {...appState} />
      <AppSidebar {...appState} />
      <AnimatePresence mode="wait">
        {loading && <motion.div
            key="app-loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[100] flex items-center justify-center"
          >
            <LoadingSpinner/>
          </motion.div>}
      </AnimatePresence>
      <AppContent {...appState} />
      <AppFooter {...appState} />
      <Toaster />
    </div>
  );
};

export default App;