import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { CalendarPlus, Trash2, Edit2, Clock, MapPin, UserCircle2, Users, Tag } from 'lucide-react';
import { ROLES } from '@/config/roles';
import { useToast } from '@/components/ui/use-toast';

const SAO_PAULO_TIMEZONE = 'America/Sao_Paulo';

const CalendarPage = ({ 
  events, 
  currentUser, 
  createEventHandler, 
  deleteEventHandler, 
  updateEventHandler, 
  allUsers, 
  supabaseClient,
  fetchAllData
}) => {
  const [showEventModal, setShowEventModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEventData, setCurrentEventData] = useState({
    id: null,
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    location: '',
    attendees_emails: '', 
    attendees_roles: '' 
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const formatDate = (dateString, includeTime = true) => {
    if (!dateString) return "Data inválida";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) throw new Error("Data inválida no objeto Date");
      
      const options = {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: SAO_PAULO_TIMEZONE,
        ...(includeTime && { hour: '2-digit', minute: '2-digit', hour12: false })
      };
      let formatted = date.toLocaleDateString('pt-BR', options);
      if (includeTime) {
        formatted = formatted.replace(' ', ' às '); 
      }
      return formatted;
    } catch (error) {
      console.error("Erro ao formatar data:", dateString, error);
      return "Data inválida";
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) throw new Error("Data inválida no objeto Date");
      
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: SAO_PAULO_TIMEZONE, hour12: false });
    } catch (error) {
      console.error("Erro ao formatar hora:", dateString, error);
      return "";
    }
  };

  const formatDateTimeLocal = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      
      const pad = (num) => String(num).padStart(2, '0');
      
      const year = date.getFullYear();
      const month = pad(date.getMonth() + 1);
      const day = pad(date.getDate());
      const hours = pad(date.getHours());
      const minutes = pad(date.getMinutes());
      
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch (error) {
      console.error("Erro ao formatar datetime-local:", dateString, error);
      return '';
    }
  };
  
  const resetModal = () => {
    setCurrentEventData({ id: null, title: '', description: '', start_time: '', end_time: '', location: '', attendees_emails: '', attendees_roles: '' });
    setIsEditing(false);
  };

  const handleOpenCreateModal = () => {
    resetModal();
    setShowEventModal(true);
  };

  const handleOpenEditModal = (event) => {
    setIsEditing(true);
    setCurrentEventData({
      id: event.id,
      title: event.title,
      description: event.description || '',
      start_time: formatDateTimeLocal(event.start_time),
      end_time: formatDateTimeLocal(event.end_time),
      location: event.location || '',
      attendees_emails: event.attendees_emails ? event.attendees_emails.join(', ') : '',
      attendees_roles: event.attendees_roles ? event.attendees_roles.join(', ') : ''
    });
    setShowEventModal(true);
  };

  const handleSaveEvent = async () => {
    setLoading(true);
    try {
      const payload = {
        ...currentEventData,
        attendees_emails: currentEventData.attendees_emails.split(',').map(e => e.trim()).filter(e => e),
        attendees_roles: currentEventData.attendees_roles.split(',').map(r => r.trim()).filter(r => r)
      };

      if (isEditing) {
        await updateEventHandler(payload, setCurrentEventData, setShowEventModal, setIsEditing);
      } else {
        await createEventHandler(payload, setCurrentEventData, setShowEventModal);
      }
      resetModal();
      setShowEventModal(false);
    } finally {
      setLoading(false);
    }
  };

  const handleInternalDeleteEvent = async (eventId) => {
    setLoading(true);
    try {
      await deleteEventHandler(eventId);
    } finally {
      setLoading(false);
    }
  };
  
  const canManageEvent = (event) => {
    return event.created_by_user_id === currentUser.id || currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.GERENTE || currentUser.role === ROLES.DIRETOR;
  };

  const sortedEvents = events ? [...events].sort((a,b) => new Date(a.created_at) - new Date(b.created_at)).sort((a,b) => new Date(a.start_time) - new Date(b.start_time)) : [];

  const groupedEvents = sortedEvents.reduce((acc, event) => {
    const dateKey = formatDate(event.start_time, false);
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(event);
    return acc;
  }, {});

  const availableRolesForEvents = Object.values(ROLES);


  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-bold text-foreground"
        >
          Calendário de Eventos
        </motion.h1>
        <Button onClick={handleOpenCreateModal} className="w-full sm:w-auto" disabled={loading}>
          <CalendarPlus className="w-4 h-4 mr-2" /> Criar Evento
        </Button>
      </div>

      {sortedEvents.length === 0 ? (
        <p className="text-muted-foreground text-center py-10">Nenhum evento agendado. Crie o primeiro!</p>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedEvents).map(([dateKey, dayEvents]) => (
            <div key={dateKey}>
              <h2 className="text-xl font-semibold text-primary mb-3 pb-2 border-b border-border">{dateKey}</h2>
              <div className="space-y-4">
                {dayEvents.map((event, index) => (
                  <motion.div
                    key={event.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                    className="bg-card rounded-xl shadow-lg border border-border p-6 card-hover"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                      <div>
                        <h3 className="text-xl font-semibold text-foreground mb-1">{event.title}</h3>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <p className="flex items-center"><Clock className="w-4 h-4 mr-2 text-primary/70" /> {formatTime(event.start_time)} - {formatTime(event.end_time)}</p>
                          {event.location && <p className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-primary/70" /> {event.location}</p>}
                          <p className="flex items-center"><UserCircle2 className="w-4 h-4 mr-2 text-primary/70" /> Criado por: {event.created_by_user_name || 'Desconhecido'}</p>
                          {event.attendees_emails && event.attendees_emails.length > 0 && (
                            <p className="flex items-center"><Users className="w-4 h-4 mr-2 text-primary/70" /> E-mails: {event.attendees_emails.join(', ')}</p>
                          )}
                          {event.attendees_roles && event.attendees_roles.length > 0 && (
                            <p className="flex items-center"><Tag className="w-4 h-4 mr-2 text-primary/70" /> Setores: {event.attendees_roles.join(', ')}</p>
                          )}
                        </div>
                      </div>
                      {canManageEvent(event) && (
                        <div className="flex space-x-2 mt-2 sm:mt-0">
                          <Button variant="outline" size="icon" onClick={() => handleOpenEditModal(event)} disabled={loading}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="destructive" size="icon" onClick={() => handleInternalDeleteEvent(event.id)} disabled={loading}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                    {event.description && <p className="text-foreground mt-3 text-sm whitespace-pre-wrap">{event.description}</p>}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showEventModal} onOpenChange={(isOpen) => { 
        if(!isOpen) {
          resetModal(); 
          setShowEventModal(false);
        }
      }}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Editar Evento' : 'Criar Novo Evento'}</DialogTitle>
            <DialogDescription>
              Preencha os detalhes do evento abaixo. Os horários serão baseados no fuso horário de Brasília.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="event-title" className="text-right">Título</Label>
              <Input id="event-title" value={currentEventData.title} onChange={(e) => setCurrentEventData({...currentEventData, title: e.target.value})} className="col-span-3" disabled={loading} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="event-start_time" className="text-right">Início</Label>
              <Input id="event-start_time" type="datetime-local" value={currentEventData.start_time} onChange={(e) => setCurrentEventData({...currentEventData, start_time: e.target.value})} className="col-span-3" disabled={loading} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="event-end_time" className="text-right">Fim</Label>
              <Input id="event-end_time" type="datetime-local" value={currentEventData.end_time} onChange={(e) => setCurrentEventData({...currentEventData, end_time: e.target.value})} className="col-span-3" disabled={loading} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="event-location" className="text-right">Local</Label>
              <Input id="event-location" value={currentEventData.location} onChange={(e) => setCurrentEventData({...currentEventData, location: e.target.value})} className="col-span-3" placeholder="Ex: Sala de Reunião A" disabled={loading} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="event-description" className="text-right">Descrição</Label>
              <Textarea id="event-description" value={currentEventData.description} onChange={(e) => setCurrentEventData({...currentEventData, description: e.target.value})} className="col-span-3 min-h-[100px]" placeholder="Detalhes adicionais sobre o evento..." disabled={loading} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="event-attendees-emails" className="text-right">E-mails (separados por vírgula)</Label>
              <Input id="event-attendees-emails" value={currentEventData.attendees_emails} onChange={(e) => setCurrentEventData({...currentEventData, attendees_emails: e.target.value})} className="col-span-3" placeholder="email1@ex.com, email2@ex.com" disabled={loading} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="event-attendees-roles" className="text-right">Setores (separados por vírgula)</Label>
              <Input id="event-attendees-roles" value={currentEventData.attendees_roles} onChange={(e) => setCurrentEventData({...currentEventData, attendees_roles: e.target.value})} className="col-span-3" placeholder="TI, RH, Marketing" disabled={loading} />
              <p className="col-span-4 text-xs text-muted-foreground text-center mt-1">Cargos disponíveis: {availableRolesForEvents.join(', ')}</p>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" onClick={() => { resetModal(); setShowEventModal(false); }} disabled={loading}>Cancelar</Button>
            </DialogClose>
            <Button type="button" onClick={handleSaveEvent} disabled={loading}>
                {loading ? (isEditing ? 'Salvando...' : 'Criando...') : (isEditing ? 'Salvar Alterações' : 'Criar Evento')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CalendarPage;