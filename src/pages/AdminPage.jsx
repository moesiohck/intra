import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';
import { ROLES } from '@/config/roles';
import { BadgeHelp, Users, ClipboardList } from 'lucide-react';

import PendingUsersTab from '@/components/admin/PendingUsersTab';
import UserRequestsTab from '@/components/admin/UserRequestsTab';
import SupportTicketsTab from '@/components/admin/SupportTicketsTab';
import EditRequestModal from '@/components/admin/EditRequestModal';
import EditTicketModal from '@/components/admin/EditTicketModal';

const priorityMapFromDbForAdmin = {
  1: "Baixa",
  2: "Média",
  3: "Alta",
  4: "Urgente",
};

const priorityMapToDbForAdmin = {
  "Baixa": 1,
  "Média": 2,
  "Alta": 3,
  "Urgente": 4,
};

const AdminPage = ({ 
  pendingUsers, 
  onApproveUser, 
  onRejectUser, 
  userRequests, 
  supportTickets,
  currentUser,
  onUpdateRequestStatus,
  onUpdateRequestByAdmin,
  onDeleteRequestByAdmin,
  onUpdateSupportTicketStatus,
  onDeleteSupportTicket,
  fetchAllData,
  handleNotImplemented,
  users 
}) => {
  const { toast } = useToast();
  const [editingRequest, setEditingRequest] = useState(null);
  const [showEditRequestModal, setShowEditRequestModal] = useState(false);
  const [editedRequestData, setEditedRequestData] = useState({
    id: '', type: '', description: '', startDate: '', endDate: '', status: '', admin_notes: ''
  });
  
  const [editingTicket, setEditingTicket] = useState(null);
  const [showEditTicketModal, setShowEditTicketModal] = useState(false);
  const [editedTicketData, setEditedTicketData] = useState({
    id: '', status: '', priority: 'Média', solution_notes: '', assigned_to: null, assigned_to_email: ''
  });

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pendingUsers'); 

  const canManageAllRequests = currentUser?.role === ROLES.ADMIN || currentUser?.role === ROLES.RH || currentUser?.role === ROLES.DIRETOR || currentUser?.role === ROLES.GERENTE;
  const canManageTickets = currentUser?.role === ROLES.ADMIN || currentUser?.role === ROLES.TI || currentUser?.role === ROLES.GERENTE || currentUser?.role === ROLES.DIRETOR;
  const isAdminUser = currentUser?.role === ROLES.ADMIN;

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabFromUrl = urlParams.get('tab');
    const ticketIdFromUrl = urlParams.get('ticket_id');
    const storedTab = sessionStorage.getItem('selectedAdminTab');

    if (tabFromUrl) {
      setActiveTab(tabFromUrl);
      if (ticketIdFromUrl && tabFromUrl === 'supportTickets' && supportTickets.length > 0) {
        const ticketToEdit = supportTickets.find(t => t.id.toString() === ticketIdFromUrl.toString());
        if (ticketToEdit) handleEditTicket(ticketToEdit);
      }
       const newUrl = window.location.pathname; 
       window.history.replaceState({}, '', newUrl);
    } else if (storedTab) {
      setActiveTab(storedTab);
      sessionStorage.removeItem('selectedAdminTab');
      const selectedTicketId = sessionStorage.getItem('selectedTicketIdForAdmin');
      if (selectedTicketId && storedTab === 'supportTickets' && supportTickets.length > 0) {
          const ticketToEdit = supportTickets.find(t => t.id.toString() === selectedTicketId.toString());
          if (ticketToEdit) handleEditTicket(ticketToEdit);
          sessionStorage.removeItem('selectedTicketIdForAdmin');
      }
    }
  }, [supportTickets]);


  const resetEditRequestModal = () => {
    setEditingRequest(null);
    setShowEditRequestModal(false);
    setEditedRequestData({ id: '', type: '', description: '', startDate: '', endDate: '', status: '', admin_notes: '' });
  };

  const resetEditTicketModal = () => {
    setEditingTicket(null);
    setShowEditTicketModal(false);
    setEditedTicketData({ id: '', status: '', priority: 'Média', solution_notes: '', assigned_to: null, assigned_to_email: '' });
  };


  const handleEditRequest = (request) => {
    resetEditTicketModal();
    setEditingRequest(request);
    setEditedRequestData({
      id: request.id,
      type: request.type,
      description: request.description,
      startDate: request.start_date ? new Date(request.start_date).toISOString().split('T')[0] : '',
      endDate: request.end_date ? new Date(request.end_date).toISOString().split('T')[0] : '',
      status: request.status,
      admin_notes: request.admin_notes || ''
    });
    setShowEditRequestModal(true);
  };

  const handleEditRequestInputChange = (e) => {
    const { name, value } = e.target;
    setEditedRequestData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditRequestSelectChange = (name, value) => {
    setEditedRequestData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveEditedRequest = async () => {
    if (!editedRequestData.type || !editedRequestData.description || !editedRequestData.status) {
      toast({ title: "Campos Obrigatórios", description: "Tipo, descrição e status são obrigatórios.", variant: "destructive" });
      return;
    }
    setLoading(true);
    const payload = {
      ...editedRequestData,
      startDate: editedRequestData.startDate || null,
      endDate: editedRequestData.endDate || null,
    };
    await onUpdateRequestByAdmin(payload);
    setLoading(false);
    resetEditRequestModal();
    if (fetchAllData) fetchAllData();
  };

  const handleDeleteRequest = async (requestId) => {
    setLoading(true);
    await onDeleteRequestByAdmin(requestId);
    setLoading(false);
    if (fetchAllData) fetchAllData();
  };

  const handleEditTicket = (ticket) => {
    resetEditRequestModal();
    setEditingTicket(ticket);
    const assignedUser = users.find(u => u.id === ticket.assigned_to);
    setEditedTicketData({
      id: ticket.id,
      status: ticket.status || '',
      priority: priorityMapFromDbForAdmin[ticket.priority] || 'Média', 
      solution_notes: ticket.solution_notes || '',
      assigned_to: ticket.assigned_to || null,
      assigned_to_email: assignedUser ? assignedUser.email : ''
    });
    setShowEditTicketModal(true);
  };
  
  const handleEditTicketInputChange = (e) => {
    const { name, value } = e.target;
    setEditedTicketData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditTicketSelectChange = (name, value) => {
    setEditedTicketData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveEditedTicket = async () => {
    if (!editedTicketData.status || !editedTicketData.priority) {
      toast({ title: "Campos Obrigatórios", description: "Status e prioridade são obrigatórios.", variant: "destructive" });
      return;
    }
    setLoading(true);
    
    const numericPriority = priorityMapToDbForAdmin[editedTicketData.priority];
    if (numericPriority === undefined) {
      toast({ title: "Erro de Prioridade", description: "Prioridade selecionada é inválida.", variant: "destructive"});
      setLoading(false);
      return;
    }

    let assignedUserIdToUpdate = editedTicketData.assigned_to; 

    if (editedTicketData.assigned_to_email && editedTicketData.assigned_to_email.trim() !== '') {
      const targetUser = users.find(u => u.email.toLowerCase() === editedTicketData.assigned_to_email.toLowerCase().trim());
      if (targetUser) {
        assignedUserIdToUpdate = targetUser.id;
      } else {
        toast({ title: "Usuário Não Encontrado", description: `Nenhum usuário encontrado com o e-mail: ${editedTicketData.assigned_to_email}`, variant: "destructive"});
        setLoading(false);
        return;
      }
    } else if (editedTicketData.assigned_to_email !== undefined && editedTicketData.assigned_to_email.trim() === '') {
      assignedUserIdToUpdate = null; 
    }
    
    await onUpdateSupportTicketStatus(editedTicketData.id, editedTicketData.status, editedTicketData.solution_notes, numericPriority, assignedUserIdToUpdate);
    setLoading(false);
    resetEditTicketModal();
    if (fetchAllData) fetchAllData();
  };

  const handleDeleteTicketConfirm = async (ticketId) => {
    setLoading(true);
    await onDeleteSupportTicket(ticketId);
    setLoading(false);
    if (fetchAllData) fetchAllData();
  };
  
  const TabButton = ({ id, label, count, icon: IconComponent }) => (
    <Button
      variant={activeTab === id ? 'secondary' : 'ghost'}
      onClick={() => setActiveTab(id)}
      className="flex-1 sm:flex-none justify-center sm:justify-start"
    >
      <IconComponent className="w-4 h-4 mr-2" />
      {label}
      {count > 0 && <span className="ml-2 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full">{count}</span>}
    </Button>
  );

  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'pendingUsers':
        return (
          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">Gerenciamento de Usuários Pendentes</h2>
            <PendingUsersTab 
              pendingUsers={pendingUsers} 
              onApproveUser={onApproveUser} 
              onRejectUser={onRejectUser} 
              loading={loading} 
            />
          </section>
        );
      case 'userRequests':
        return (
          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">Gerenciamento de Solicitações de Usuários</h2>
            <UserRequestsTab 
              userRequests={userRequests} 
              canManageAllRequests={canManageAllRequests}
              handleEditRequest={handleEditRequest}
              handleDeleteRequest={handleDeleteRequest}
              onUpdateRequestStatus={onUpdateRequestStatus}
              loading={loading}
            />
          </section>
        );
      case 'supportTickets':
        if (!canManageTickets) return <p className="text-muted-foreground">Acesso negado a esta aba.</p>;
        return (
          <section>
            <h2 className="text-2xl font-semibold mb-4 text-foreground">Gerenciamento de Chamados de Suporte</h2>
            <SupportTicketsTab
              supportTickets={supportTickets}
              priorityMapFromDb={priorityMapFromDbForAdmin}
              handleEditTicket={handleEditTicket}
              handleDeleteTicketConfirm={handleDeleteTicketConfirm}
              isAdminUser={isAdminUser}
              loading={loading}
            />
          </section>
        );
      default:
        return null;
    }
  };
  
  return (
    <div className="space-y-8">
      <motion.h1 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-3xl font-bold text-foreground"
      >
        Painel Administrativo
      </motion.h1>

      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        <TabButton id="pendingUsers" label="Cadastros Pendentes" count={pendingUsers.length} icon={Users} />
        <TabButton id="userRequests" label="Solicitações de Usuários" count={userRequests.filter(r => r.status === 'Pendente').length} icon={ClipboardList} />
        {canManageTickets && <TabButton id="supportTickets" label="Chamados de Suporte" count={supportTickets.filter(t => (t.status === 'Aberto' || t.status === 'Aguardando Informações') && !t.deleted_at).length} icon={BadgeHelp} />}
      </div>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
         {renderActiveTabContent()}
        </motion.div>
      </AnimatePresence>

      {editingRequest && (
        <EditRequestModal
          showModal={showEditRequestModal}
          setShowModal={setShowEditRequestModal}
          editingRequest={editingRequest}
          editedData={editedRequestData}
          onInputChange={handleEditRequestInputChange}
          onSelectChange={handleEditRequestSelectChange}
          onSave={handleSaveEditedRequest}
          loading={loading}
          onClose={resetEditRequestModal}
        />
      )}

      {editingTicket && (
        <EditTicketModal
          showModal={showEditTicketModal}
          setShowModal={setShowEditTicketModal}
          editingTicket={editingTicket}
          editedData={editedTicketData}
          onInputChange={handleEditTicketInputChange}
          onSelectChange={handleEditTicketSelectChange}
          onSave={handleSaveEditedTicket}
          loading={loading}
          onClose={resetEditTicketModal}
          allUsers={users}
        />
      )}
    </div>
  );
};

export default AdminPage;
