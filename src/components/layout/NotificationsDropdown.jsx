import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Bell, BellRing, Trash2, MessageSquare, AlertTriangle } from 'lucide-react';

const NotificationsDropdown = ({
  systemNotifications,
  setSystemNotifications,
  handleSystemNotificationClick,
  handleClearReadNotifications,
  notificationsButtonRef,
  notificationsDropdownRef
}) => {
  return (
    <div className="relative">
      <Button ref={notificationsButtonRef} variant="ghost" size="icon" onClick={() => setSystemNotifications(prev => ({ ...prev, showDropdown: !prev.showDropdown }))} aria-label="Notificações">
        {systemNotifications.unreadCount > 0 ? <BellRing className="w-5 h-5 text-primary animate-pulse"/> : <Bell className="w-5 h-5" />}
      </Button>
      {systemNotifications.unreadCount > 0 && (
        <div className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs w-4 h-4 rounded-full flex items-center justify-center pointer-events-none">
          {systemNotifications.unreadCount > 9 ? '9+' : systemNotifications.unreadCount}
        </div>
      )}
   
      {systemNotifications.showDropdown && (
        <motion.div
          ref={notificationsDropdownRef}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute top-full right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 md:w-96 bg-card rounded-xl shadow-2xl border border-border z-[60] max-h-96 overflow-y-auto p-1"
        >
          <div className="p-3 border-b border-border flex justify-between items-center sticky top-0 bg-card z-10">
            <h3 className="text-sm font-semibold text-foreground">Notificações {systemNotifications.unreadCount > 0 ? `(${systemNotifications.unreadCount} não lidas)` : ''}</h3>
            {systemNotifications.items.some(n => n.is_read) && (
               <Button variant="ghost" size="sm" onClick={handleClearReadNotifications} className="text-xs text-primary hover:text-primary/80">
                 <Trash2 className="w-3 h-3 mr-1"/> Limpar Lidas
               </Button>
            )}
          </div>
          {systemNotifications.items && systemNotifications.items.length > 0 ? (
            systemNotifications.items.map(notification => (
              <div 
                key={notification.id} 
                className={`p-3 hover:bg-accent cursor-pointer border-b border-border last:border-b-0 rounded-md ${!notification.is_read ? 'font-semibold bg-accent/50' : 'opacity-80'}`}
                onClick={() => handleSystemNotificationClick(notification)}
              >
                <div className="flex items-start gap-3">
                  {notification.type === 'ticket_update' || notification.type === 'new_ticket_assigned' || notification.type === 'new_user_pending' ? <MessageSquare className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"/> : <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0"/>}
                  <div className="flex-grow">
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1.5">
                      {new Date(notification.created_at).toLocaleDateString('pt-BR')} às {new Date(notification.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {notification.is_read && <span className="text-xs text-green-600 dark:text-green-400 mt-0.5 block">Visualizado</span>}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="p-4 text-sm text-center text-muted-foreground">Nenhuma nova notificação.</p>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default NotificationsDropdown;