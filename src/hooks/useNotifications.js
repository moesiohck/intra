import { useState, useEffect, useRef, useCallback } from 'react';

export const useNotifications = (supabaseClient, currentUser, setActiveSection, toast, fetchAllCurrentUserData) => {
  const [systemNotifications, setSystemNotifications] = useState({ items: [], unreadCount: 0, showDropdown: false });
  const notificationsButtonRef = useRef(null);
  const notificationsDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationsDropdownRef.current &&
        !notificationsDropdownRef.current.contains(event.target) &&
        notificationsButtonRef.current &&
        !notificationsButtonRef.current.contains(event.target)
      ) {
        setSystemNotifications(prev => ({ ...prev, showDropdown: false }));
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSystemNotificationClick = useCallback(async (notification) => {
    if (!supabaseClient || !currentUser || !notification || !currentUser.id) return;
    
    setSystemNotifications(prev => ({ ...prev, showDropdown: false })); 

    if (!notification.is_read) {
      const { error: readError } = await supabaseClient
        .from('user_system_notifications')
        .update({ is_read: true })
        .eq('id', notification.id);

      if (readError) {
        console.error("Erro ao marcar notificação do sistema como lida:", readError);
      } else {
        setSystemNotifications(prev => ({
          ...prev,
          items: prev.items.map(n => n.id === notification.id ? { ...n, is_read: true } : n),
          unreadCount: Math.max(0, prev.unreadCount - 1)
        }));
      }
    }

    if (notification.link_to) {
      if (notification.link_to.startsWith('/admin?tab=supportTickets&ticket_id=')) {
        const ticketId = notification.link_to.split('ticket_id=')[1];
        sessionStorage.setItem('selectedAdminTab', 'supportTickets');
        sessionStorage.setItem('selectedTicketIdForAdmin', ticketId);
        setActiveSection('admin'); 
      } else if (notification.link_to.startsWith('/admin?tab=')) {
        const tabName = notification.link_to.split('tab=')[1];
        sessionStorage.setItem('selectedAdminTab', tabName);
        setActiveSection('admin');
      } else if (notification.link_to.startsWith('/support?ticket_id=')) {
        const ticketId = notification.link_to.split('ticket_id=')[1];
        sessionStorage.setItem('selectedSupportTicketId', ticketId);
        setActiveSection('support');
      }
      else {
        setActiveSection(notification.link_to.startsWith('/') ? notification.link_to.substring(1) : notification.link_to); 
      }
    }
  }, [supabaseClient, currentUser, setActiveSection, setSystemNotifications]);

  const handleClearReadNotifications = useCallback(async () => {
    if (!supabaseClient || !currentUser || !currentUser.id) return;
    
    const { error } = await supabaseClient
      .from('user_system_notifications')
      .delete()
      .eq('user_id', currentUser.id)
      .eq('is_read', true);

    if (error) {
      toast({ title: "Erro ao limpar notificações", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Notificações Lidas Limpas", description: "Suas notificações lidas foram removidas." });
      if (fetchAllCurrentUserData) await fetchAllCurrentUserData(supabaseClient, currentUser);
    }
    setSystemNotifications(prev => ({ ...prev, showDropdown: false }));
  }, [supabaseClient, currentUser, toast, fetchAllCurrentUserData, setSystemNotifications]);

  return {
    systemNotifications,
    setSystemNotifications,
    handleSystemNotificationClick,
    handleClearReadNotifications,
    notificationsButtonRef,
    notificationsDropdownRef
  };
};