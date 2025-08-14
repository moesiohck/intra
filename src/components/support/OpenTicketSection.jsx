import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Ticket } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const priorityMapToDb = {
  "Baixa": 1,
  "Média": 2,
  "Alta": 3,
  "Urgente": 4,
};

const priorityMapFromDb = {
  1: "Baixa",
  2: "Média",
  3: "Alta",
  4: "Urgente",
};

const OpenTicketSection = ({ 
  currentUser, 
  supabaseClient, 
  fetchAllData, 
  supportTickets, 
  roles 
}) => {
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDescription, setTicketDescription] = useState('');
  const [ticketTargetDepartment, setTicketTargetDepartment] = useState('');
  const [ticketTargetEmail, setTicketTargetEmail] = useState('');
  const [ticketPriority, setTicketPriority] = useState('Média'); 
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const ticketPrioritiesText = ["Baixa", "Média", "Alta", "Urgente"]; 

  const handleOpenTicket = async (e) => {
    e.preventDefault();
    if (!supabaseClient) {
      toast({ title: "Erro de Conexão", description: "Supabase não conectado.", variant: "destructive"});
      return;
    }
    if (!ticketSubject || !ticketDescription) {
        toast({ title: "Erro", description: "Assunto e descrição são obrigatórios para abrir um chamado.", variant: "destructive"});
        return;
    }
    setLoading(true);
    
    try {
      const numericPriority = priorityMapToDb[ticketPriority];
      if (numericPriority === undefined) {
        toast({ title: "Erro de Prioridade", description: "Prioridade selecionada é inválida.", variant: "destructive"});
        setLoading(false);
        return;
      }

      const payload = { 
        subject: ticketSubject, 
        description: ticketDescription, 
        user_id: currentUser.id, 
        user_email: currentUser.email,
        user_name: currentUser.full_name,
        status: 'Aberto',
        priority: numericPriority, 
        created_at: new Date().toISOString(),
        target_department_role: ticketTargetDepartment || null,
        target_email: ticketTargetEmail || null,
      };
      
      const { data: newTicket, error } = await supabaseClient
        .from('support_tickets')
        .insert([payload])
        .select()
        .single();

      if (error) {
        console.error("Erro Supabase ao abrir chamado:", error);
        toast({ title: "Erro ao Abrir Chamado", description: `Detalhe: ${error.message}. Verifique o console para mais informações.`, variant: "destructive"});
      } else {
        toast({ title: "Chamado Aberto", description: "Seu chamado foi enviado para a equipe de suporte." });
        
        if (newTicket && (newTicket.target_department_role || newTicket.target_email)) {
          let targetUserIds = [];
          if (newTicket.target_department_role) {
            const { data: usersInDept, error: deptError } = await supabaseClient
              .from('users')
              .select('id')
              .eq('role', newTicket.target_department_role)
              .eq('status', 'approved');
            if (deptError) console.error("Erro ao buscar usuários do departamento:", deptError);
            else targetUserIds = usersInDept.map(u => u.id);
          }
          if (newTicket.target_email) {
             const { data: userByEmail, error: emailError } = await supabaseClient
              .from('users')
              .select('id')
              .eq('email', newTicket.target_email)
              .eq('status', 'approved')
              .single();
            if (emailError && emailError.code !== 'PGRST116') { 
                console.error("Erro ao buscar usuário por email:", emailError);
            } else if (userByEmail && !targetUserIds.includes(userByEmail.id)) {
                targetUserIds.push(userByEmail.id);
            }
          }
          
          if (targetUserIds.length > 0) {
            const notificationPayloads = targetUserIds.map(userId => ({
              user_id: userId,
              ticket_id: newTicket.id,
              message: `Novo chamado #${String(newTicket.id).substring(0,4)}... (${newTicket.subject.substring(0,20)}...) direcionado.`,
              type: 'new_ticket_assigned',
              link_to: `/admin?tab=supportTickets&ticket_id=${newTicket.id}`
            }));
            const { error: notificationError } = await supabaseClient
              .from('user_system_notifications')
              .insert(notificationPayloads);
            if (notificationError) console.error("Erro ao criar notificação para destinatário:", notificationError);
            else console.log("Notificação de novo chamado enviada para:", targetUserIds);
          }
        }
        setTicketSubject('');
        setTicketDescription('');
        setTicketTargetDepartment('');
        setTicketTargetEmail('');
        setTicketPriority('Média'); 
        if(fetchAllData) fetchAllData(); 
      }
    } catch (error) {
        console.error("Erro inesperado ao abrir chamado:", error);
        toast({ title: "Erro Inesperado", description: "Não foi possível abrir o chamado.", variant: "destructive"});
    }
    setLoading(false);
  };

  const getTicketPriorityText = (priorityValue) => {
    return priorityMapFromDb[priorityValue] || "Desconhecida";
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card rounded-xl p-6 shadow-lg border border-border"
      >
        <h2 className="text-xl font-bold mb-4 flex items-center text-foreground">
          <MessageSquare className="w-6 h-6 mr-2 text-green-600" />
          Abrir Chamado de Suporte
        </h2>
        <form onSubmit={handleOpenTicket} className="space-y-4">
          <div>
            <Label htmlFor="ticket-subject" className="text-sm font-medium text-foreground">Assunto</Label>
            <Input id="ticket-subject" value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder="Ex: Problema com e-mail" required className="mt-1" disabled={loading || !supabaseClient}/>
          </div>
          <div>
            <Label htmlFor="ticket-description" className="text-sm font-medium text-foreground">Descrição Detalhada</Label>
            <Textarea id="ticket-description" value={ticketDescription} onChange={(e) => setTicketDescription(e.target.value)} placeholder="Descreva o problema ou solicitação..." required className="mt-1 min-h-[100px]" disabled={loading || !supabaseClient}/>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="ticket-priority" className="text-sm font-medium">Prioridade</Label>
              <Select value={ticketPriority} onValueChange={setTicketPriority} disabled={loading || !supabaseClient}>
                <SelectTrigger id="ticket-priority" className="w-full mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{ticketPrioritiesText.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="ticket-target-department" className="text-sm font-medium">Departamento Destino (Opcional)</Label>
              <Select value={ticketTargetDepartment} onValueChange={setTicketTargetDepartment} disabled={loading || !supabaseClient}>
                <SelectTrigger id="ticket-target-department" className="w-full mt-1"><SelectValue placeholder="Selecione o departamento" /></SelectTrigger>
                <SelectContent>{roles.map(role => <SelectItem key={role} value={role}>{role}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="ticket-target-email" className="text-sm font-medium text-foreground">E-mail Específico (Opcional)</Label>
            <Input id="ticket-target-email" type="email" value={ticketTargetEmail} onChange={(e) => setTicketTargetEmail(e.target.value)} placeholder="Ex: suporte.ti@empresa.com" className="mt-1" disabled={loading || !supabaseClient}/>
          </div>
          <Button type="submit" className="w-full" disabled={loading || !supabaseClient}>{loading ? 'Enviando...' : 'Enviar Chamado'}</Button>
        </form>
      </motion.div>

      {supportTickets && supportTickets.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-card rounded-xl p-6 shadow-lg border border-border mt-8"
        >
          <h2 className="text-xl font-bold mb-4 flex items-center text-foreground">
            <Ticket className="w-6 h-6 mr-2 text-indigo-500" />
            Meus Chamados Abertos
          </h2>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {supportTickets.map(ticket => (
              <div key={ticket.id} className="p-3 border border-border rounded-md hover:bg-accent transition-colors">
                <p className="font-medium text-foreground">{ticket.subject}</p>
                <p className="text-xs text-muted-foreground">Status: {ticket.status} - Prioridade: {getTicketPriorityText(ticket.priority)}</p>
                <p className="text-xs text-muted-foreground">Criado em: {new Date(ticket.created_at).toLocaleDateString('pt-BR')}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </>
  );
};

export default OpenTicketSection;