
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Home, Settings, Newspaper, BookOpen, CalendarDays, HelpCircle, ClipboardList, Users, Briefcase, Film, FileText } from 'lucide-react';
import { ROLES } from '@/config/roles';

const AppSidebar = (props) => {
  const {
    activeSection, setActiveSection, isMobileMenuOpen, setIsMobileMenuOpen,
    isAdminEquivalent, canAccessManagementDropdown, currentUser
  } = props;

  const menuItems = [
    { id: 'home', icon: Home, label: 'Início', requiredRole: null },
    { id: 'apps', icon: Settings, label: 'Aplicativos', requiredRole: null },
  ];

  const resourcesDropdownItems = [
    { id: 'news', icon: Newspaper, label: 'Notícias', requiredRole: null },
    { id: 'info', icon: BookOpen, label: 'Informativos', requiredRole: null },
    { id: 'calendar', icon: CalendarDays, label: 'Calendário', requiredRole: null },
  ];

  const managementDropdownItems = [
    { id: 'support', icon: HelpCircle, label: 'Suporte', requiredRole: null }, 
    { id: 'admin', icon: ClipboardList, label: 'Painel Admin', requiredRole: ROLES.ADMIN }, 
    { id: 'manage-users', icon: Users, label: 'Gerenciar Usuários', requiredRole: ROLES.ADMIN },
    { id: 'report', icon: FileText, label: 'Relatório do Projeto', requiredRole: ROLES.ADMIN }
  ];

  const evolutionItem = { id: 'evolution', icon: Film, label: 'Nice Evolução', requiredRole: null };
  
  const filteredMenuItems = menuItems.filter(item => {
    if (!item.requiredRole) return true;
    return isAdminEquivalent; 
  });

  const filteredManagementDropdownItems = managementDropdownItems.filter(item => {
    if (!item.requiredRole) return true;
    if (item.id === 'admin') {
      return currentUser?.role === ROLES.RH || currentUser?.role === ROLES.TI || isAdminEquivalent;
    }
    if (item.id === 'manage-users' || item.id === 'report') {
      return isAdminEquivalent;
    }
    return isAdminEquivalent;
  });

  if (!isMobileMenuOpen) return null;

  return (
    <AnimatePresence mode="wait">
      {isMobileMenuOpen && (
        <motion.div
          key="mobile-menu"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-card border-t border-border"
        >
          <div className="px-2 pt-2 pb-3 space-y-1">
            {filteredMenuItems.map((item) => (
              <Button
                key={item.id}
                variant={activeSection === item.id ? "secondary" : "ghost"}
                onClick={() => {
                  setActiveSection(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center w-full justify-start px-3 py-2 rounded-md text-base font-medium"
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </Button>
            ))}
            <div className="pt-2">
                <h3 className="px-3 text-xs font-semibold uppercase text-muted-foreground tracking-wider">Recursos</h3>
                {resourcesDropdownItems.map((item) => (
                    <Button key={item.id} variant={activeSection === item.id ? "secondary" : "ghost"} onClick={() => { setActiveSection(item.id); setIsMobileMenuOpen(false);}} className="flex items-center w-full justify-start px-3 py-2 rounded-md text-base font-medium">
                        <item.icon className="w-5 h-5 mr-3" />{item.label}
                    </Button>
                ))}
            </div>
            {canAccessManagementDropdown && filteredManagementDropdownItems.length > 0 && (
                <div className="pt-2">
                    <h3 className="px-3 text-xs font-semibold uppercase text-muted-foreground tracking-wider">Gestão</h3>
                    {filteredManagementDropdownItems.map((item) => (
                         <Button key={item.id} variant={activeSection === item.id ? "secondary" : "ghost"} onClick={() => { setActiveSection(item.id); setIsMobileMenuOpen(false);}} className="flex items-center w-full justify-start px-3 py-2 rounded-md text-base font-medium">
                            <item.icon className="w-5 h-5 mr-3" />{item.label}
                        </Button>
                    ))}
                </div>
            )}
             <div className="pt-2">
                <Button
                    key={evolutionItem.id}
                    variant={activeSection === evolutionItem.id ? "secondary" : "ghost"}
                    onClick={() => {
                    setActiveSection(evolutionItem.id);
                    setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full justify-start px-3 py-2 rounded-md text-base font-medium"
                >
                    <evolutionItem.icon className="w-5 h-5 mr-3" />
                    {evolutionItem.label}
                </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AppSidebar;
