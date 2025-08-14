
import React from 'react';
import { motion } from 'framer-motion';
import {
  Home, Settings, Search, Menu, X, User, HelpCircle, LogOut, Users, ClipboardList,
  CalendarDays, Sun, Moon, Bell, ChevronDown, Briefcase, Newspaper, BookOpen, Film, FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuGroup
} from "@/components/ui/dropdown-menu";
import { ROLES } from '@/config/roles';
import NotificationsDropdown from '@/components/layout/NotificationsDropdown';

const AppHeader = (props) => {
  const {
    currentUser, activeSection, setActiveSection, isMobileMenuOpen, setIsMobileMenuOpen,
    isDarkMode, toggleDarkMode, handleNotImplemented, handleLogout,
    systemNotifications, setSystemNotifications, handleSystemNotificationClick, handleClearReadNotifications,
    notificationsButtonRef, notificationsDropdownRef,
    isAdminEquivalent, canAccessManagementDropdown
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

  const logoUrlDark = "https://iili.io/FC5PYOb.png";
  const logoUrlLight = "https://iili.io/FC5sRwb.png";

  return (
    <header className="bg-card shadow-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center flex-shrink-0 mr-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => setActiveSection('home')}
              className="cursor-pointer"
            >
              <img src={logoUrlDark} alt="NicePlanet Intranet Logo Dark" className="h-8 sm:h-10 dark:block hidden" />
              <img src={logoUrlLight} alt="NicePlanet Intranet Logo Light" className="h-8 sm:h-10 dark:hidden block" />
            </motion.div>
          </div>

          <nav className="hidden md:flex items-center space-x-0.5 lg:space-x-1">
            {filteredMenuItems.map((item) => (
              <Button
                key={item.id}
                variant={activeSection === item.id ? "secondary" : "ghost"}
                onClick={() => setActiveSection(item.id)}
                className={`flex items-center px-2 lg:px-3 py-2 rounded-md text-xs lg:text-sm font-medium`}
              >
                <item.icon className="w-3.5 h-3.5 lg:w-4 lg:h-4 mr-1 lg:mr-2" />
                {item.label}
              </Button>
            ))}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center px-2 lg:px-3 py-2 rounded-md text-xs lg:text-sm font-medium">
                  <BookOpen className="w-3.5 h-3.5 lg:w-4 lg:h-4 mr-1 lg:mr-2" />
                  Recursos <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 z-[60]">
                <DropdownMenuGroup>
                  {resourcesDropdownItems.map((item) => (
                     <DropdownMenuItem key={item.id} onClick={() => setActiveSection(item.id)} className="cursor-pointer">
                      <item.icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

           {canAccessManagementDropdown && filteredManagementDropdownItems.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center px-2 lg:px-3 py-2 rounded-md text-xs lg:text-sm font-medium">
                    <Briefcase className="w-3.5 h-3.5 lg:w-4 lg:h-4 mr-1 lg:mr-2" />
                    Gestão <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-70" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 z-[60]">
                  <DropdownMenuGroup>
                    {filteredManagementDropdownItems.map((item) => (
                      <DropdownMenuItem key={item.id} onClick={() => setActiveSection(item.id)} className="cursor-pointer">
                        <item.icon className="w-4 h-4 mr-2" />
                        {item.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
           )}
            <Button
              key={evolutionItem.id}
              variant={activeSection === evolutionItem.id ? "secondary" : "ghost"}
              onClick={() => setActiveSection(evolutionItem.id)}
              className={`flex items-center px-2 lg:px-3 py-2 rounded-md text-xs lg:text-sm font-medium`}
            >
              <evolutionItem.icon className="w-3.5 h-3.5 lg:w-4 lg:h-4 mr-1 lg:mr-2" />
              {evolutionItem.label}
            </Button>
          </nav>

          <div className="flex items-center space-x-1 sm:space-x-2 ml-auto">
            <Button variant="ghost" size="icon" onClick={toggleDarkMode} aria-label="Alternar tema">
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleNotImplemented} aria-label="Pesquisar" className="hidden sm:inline-flex">
              <Search className="w-5 h-5" />
            </Button>
            
            <NotificationsDropdown 
              systemNotifications={systemNotifications}
              setSystemNotifications={setSystemNotifications}
              handleSystemNotificationClick={handleSystemNotificationClick}
              handleClearReadNotifications={handleClearReadNotifications}
              notificationsButtonRef={notificationsButtonRef}
              notificationsDropdownRef={notificationsDropdownRef}
            />

            <div className="relative group">
              <Button variant="ghost" size="icon" aria-label="Perfil do usuário" onClick={() => setActiveSection('employee')}>
                {currentUser?.avatar_url ? (
                   <img src={currentUser.avatar_url} alt="Avatar" className="w-6 h-6 rounded-full object-cover" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </Button>
              <div className="absolute right-0 mt-2 w-56 bg-card rounded-md shadow-lg py-1 z-[60] opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 border border-border">
                <div className="px-4 py-3">
                  <p className="text-sm font-semibold text-foreground truncate">{currentUser?.full_name}</p>
                  <p className="text-xs text-muted-foreground truncate">{currentUser?.email}</p>
                </div>
                <hr className="border-border"/>
                 <button
                  onClick={() => { setActiveSection('employee'); }}
                  className="w-full text-left flex items-center px-4 py-2 text-sm text-foreground hover:bg-accent"
                >
                  <User className="w-4 h-4 mr-2" />
                  Perfil
                </button>
                 <button
                  onClick={() => handleLogout(false, false)}
                  className="w-full text-left flex items-center px-4 py-2 text-sm text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </button>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Abrir menu mobile"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
