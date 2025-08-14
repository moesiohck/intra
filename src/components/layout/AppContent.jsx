
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminPage from '@/pages/AdminPage';
import HomePage from '@/pages/HomePage';
import AppsPage from '@/pages/AppsPage';
import InfoPage from '@/pages/InfoPage';
import NewsPage from '@/pages/NewsPage';
import EmployeePage from '@/pages/EmployeePage';
import SupportPage from '@/pages/SupportPage';
import ManageUsersPage from '@/pages/ManageUsersPage'; 
import CalendarPage from '@/pages/CalendarPage';
import EvolutionPage from '@/pages/EvolutionPage';
import ManageEvolutionVideos from '@/components/admin/ManageEvolutionVideos';
import ReportPage from '@/pages/ReportPage';

import * as UserService from '@/services/userService';
import * as NewsService from '@/services/newsService';
import * as RequestService from '@/services/requestService';
import * as FaqService from '@/services/faqService';
import * as EventService from '@/services/eventService';
import * as SupportTicketService from '@/services/supportTicketService';
import * as EvolutionService from '@/services/evolutionService';
import { ROLES } from '@/config/roles';

const AppContent = (props) => {
  const {
    activeSection, currentUser, newsItems, events, userRequests, faqItems, supportTickets,
    pendingUsers, users, evolutionVideos,
    supabaseClient, toast, handleLogout, fetchAllCurrentUserDataWrapper, handleNotImplemented,
    setCurrentUser, setActiveSection,
    loading, setLoading,
    isAdminEquivalent
  } = props;

  if (!supabaseClient || !currentUser || !currentUser.id) {
    return (
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold text-destructive">Erro de Conexão ou Usuário</h1>
        <p>Cliente Supabase ou usuário atual não está disponível.</p>
      </div>
    );
  }
  const canAccessAdminPage = isAdminEquivalent || currentUser.role === ROLES.RH || currentUser.role === ROLES.TI;

  const renderContent = () => {
    switch (activeSection) {
      case 'home': return <HomePage key="home" handleNotImplemented={handleNotImplemented} newsItems={newsItems} events={events} currentUser={currentUser} setActiveSection={setActiveSection} />;
      case 'apps': return <AppsPage key="apps" handleNotImplemented={handleNotImplemented} />;
      case 'calendar': return <CalendarPage 
                                key="calendar"
                                events={events} 
                                currentUser={currentUser} 
                                allUsers={users}
                                supabaseClient={supabaseClient}
                                fetchAllData={() => fetchAllCurrentUserDataWrapper(supabaseClient, currentUser)}
                                createEventHandler={async (data, setData, setShowModal) => {
                                  const result = await EventService.handleCreateEvent(supabaseClient, data, currentUser, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                  if (result.success) {
                                    setData({ id: null, title: '', description: '', start_time: '', end_time: '', location: '', attendees_emails: '', attendees_roles: '' });
                                    setShowModal(false);
                                    await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                  }
                                  return result;
                                }}
                                updateEventHandler={async (data, setData, setShowModal, setIsEditing) => {
                                  const result = await EventService.handleUpdateEvent(supabaseClient, data, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                  if (result.success) {
                                    setData({ id: null, title: '', description: '', start_time: '', end_time: '', location: '', attendees_emails: '', attendees_roles: '' });
                                    setShowModal(false);
                                    setIsEditing(false);
                                    await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                  }
                                  return result;
                                }}
                                deleteEventHandler={async (id) => {
                                  const result = await EventService.handleDeleteEvent(supabaseClient, id, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                  if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                  return result;
                                }}
                              />;
      case 'info': return <InfoPage key="info" handleNotImplemented={handleNotImplemented} />;
      case 'news': return <NewsPage 
                            key="news"
                            newsItems={newsItems} 
                            currentUser={currentUser} 
                            createNewsHandler={props.handleCreateNews}
                            deleteNewsHandler={props.handleDeleteNews}
                          />;
      case 'employee': return <EmployeePage 
                                key="employee"
                                currentUser={currentUser} 
                                userRequests={userRequests.filter(req => req.user_id === currentUser.id)} 
                                createRequestHandler={props.handleCreateRequest}
                                handleNotImplemented={handleNotImplemented} 
                                onUpdateProfile={props.handleUpdateUserProfile} 
                              />;
      case 'support': return <SupportPage 
                              key="support"
                              currentUser={currentUser} 
                              faqItems={faqItems} 
                              createFaqHandler={async (data, setData, setShowModal) => {
                                const result = await FaqService.handleCreateFaq(supabaseClient, data, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                if (result.success) {
                                  setData({ question: '', answer: '' });
                                  setShowModal(false);
                                  await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                }
                                return result;
                              }}
                              deleteFaqHandler={async (id) => {
                                const result = await FaqService.handleDeleteFaq(supabaseClient, id, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                if (result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                return result;
                              }}
                              handleNotImplemented={handleNotImplemented}
                              supabaseClient={supabaseClient}
                              fetchAllData={() => fetchAllCurrentUserDataWrapper(supabaseClient, currentUser)}
                              supportTickets={supportTickets.filter(st => st.user_id === currentUser.id && !st.deleted_at)}
                              roles={Object.values(ROLES)}
                            />;
      case 'admin': return canAccessAdminPage ? <AdminPage 
                                                  key="admin"
                                                  pendingUsers={pendingUsers} 
                                                  users={users}
                                                  onApproveUser={props.handleApproveUser} 
                                                  onRejectUser={props.handleRejectUser} 
                                                  userRequests={userRequests} 
                                                  supportTickets={supportTickets.filter(st => !st.deleted_at)}
                                                  currentUser={currentUser}
                                                  onUpdateRequestStatus={async (requestId, status) => {
                                                    const result = await RequestService.handleUpdateRequestStatus(supabaseClient, requestId, status, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                                    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                                    return result;
                                                  }}
                                                  onUpdateRequestByAdmin={async (requestData) => {
                                                    const result = await RequestService.handleUpdateRequestByAdmin(supabaseClient, requestData, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                                    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                                    return result;
                                                  }}
                                                  onDeleteRequestByAdmin={async (requestId) => {
                                                    const result = await RequestService.handleDeleteRequestByAdmin(supabaseClient, requestId, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                                    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                                    return result;
                                                  }}
                                                  onUpdateSupportTicketStatus={async (ticketId, newStatus, solutionNotes, priority, assignedTo) => {
                                                    const result = await SupportTicketService.handleUpdateSupportTicketStatus(supabaseClient, ticketId, newStatus, solutionNotes, priority, assignedTo, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                                    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                                    return result;
                                                  }}
                                                  onDeleteSupportTicket={async (ticketId) => {
                                                    const result = await SupportTicketService.handleDeleteSupportTicket(supabaseClient, ticketId, toast, (isAuthErr) => handleLogout(false, isAuthErr));
                                                    if(result.success) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
                                                    return result;
                                                  }}
                                                  fetchAllData={() => fetchAllCurrentUserDataWrapper(supabaseClient, currentUser)}
                                                  handleNotImplemented={handleNotImplemented}
                                                /> : <div key="admin-denied" className="text-center p-8"><h1 className="text-2xl font-bold">Acesso Negado</h1><p>Você não tem permissão para acessar esta área.</p></div>;
      case 'manage-users': return isAdminEquivalent ? <ManageUsersPage
                                                                  key="manage-users"
                                                                  allUsers={users.filter(u => u.status === 'approved')}
                                                                  onUpdateUser={props.handleUpdateUserByAdmin}
                                                                  onDeleteUser={props.handleDeleteUserByAdmin}
                                                                  currentUserRole={currentUser.role}
                                                                  loading={loading}
                                                                /> : <div key="manage-users-denied" className="text-center p-8"><h1 className="text-2xl font-bold">Acesso Negado</h1><p>Você não tem permissão para acessar esta área.</p></div>;
      case 'evolution': return <EvolutionPage 
                                  key="evolution"
                                  currentUser={currentUser}
                                  supabaseClient={supabaseClient}
                                  fetchAllCurrentUserDataWrapper={fetchAllCurrentUserDataWrapper}
                                  evolutionVideos={evolutionVideos}
                                  handleNotImplemented={handleNotImplemented}
                                  loading={loading}
                                  setLoading={setLoading}
                                />;
      case 'manage-evolution': return isAdminEquivalent ? <ManageEvolutionVideos
                                                                key="manage-evolution"
                                                                allVideosFromProps={evolutionVideos || []}
                                                                onUploadVideo={props.handleUploadEvolutionVideo}
                                                                onUpdateVideo={props.handleUpdateEvolutionVideo}
                                                                onDeleteVideo={props.handleDeleteEvolutionVideo}
                                                                loading={loading}
                                                                toastFn={toast}
                                                                currentUser={currentUser}
                                                                supabaseClient={supabaseClient}
                                                                fetchAllCurrentUserDataWrapper={fetchAllCurrentUserDataWrapper}
                                                            /> : <div key="manage-evolution-denied" className="text-center p-8"><h1 className="text-2xl font-bold">Acesso Negado</h1><p>Você não tem permissão para acessar esta área.</p></div>;
      case 'report': return isAdminEquivalent ? <ReportPage key="report" /> : <div key="report-denied" className="text-center p-8"><h1 className="text-2xl font-bold">Acesso Negado</h1><p>Você não tem permissão para acessar esta área.</p></div>;
      default: return <HomePage key="default-home" handleNotImplemented={handleNotImplemented} newsItems={newsItems} events={events} currentUser={currentUser} setActiveSection={setActiveSection} />;
    }
  };

  return (
    <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          className="relative z-10" 
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </main>
  );
};

export default AppContent;
