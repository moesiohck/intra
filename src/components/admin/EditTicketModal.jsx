import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';

const ticketStatuses = ["Aberto", "Em Andamento", "Resolvido", "Fechado", "Aguardando Informações"];
const ticketPrioritiesText = ["Baixa", "Média", "Alta", "Urgente"];

const EditTicketModal = ({ 
  showModal, 
  setShowModal, 
  editingTicket, 
  editedData, 
  onInputChange, 
  onSelectChange, 
  onSave, 
  loading,
  onClose,
  allUsers 
}) => {
  const [assignedUserEmail, setAssignedUserEmail] = useState('');

  useEffect(() => {
    if (editedData && editedData.assigned_to_email !== undefined) {
      setAssignedUserEmail(editedData.assigned_to_email);
    } else if (editedData?.assigned_to && allUsers) {
      const assignedUser = allUsers.find(user => user.id === editedData.assigned_to);
      setAssignedUserEmail(assignedUser ? assignedUser.email : '');
    } else {
      setAssignedUserEmail('');
    }
  }, [editedData, allUsers]);


  if (!editingTicket || !editedData) return null;

  const handleAssignedUserEmailChange = (e) => {
    const newEmail = e.target.value;
    setAssignedUserEmail(newEmail);
    onInputChange({ target: { name: 'assigned_to_email', value: newEmail } });
  };


  return (
    <Dialog open={showModal} onOpenChange={(isOpen) => { setShowModal(isOpen); if (!isOpen && onClose) onClose();}}>
      <DialogContent className="sm:max-w-lg z-[100]">
        <DialogHeader>
          <DialogTitle>Gerenciar Chamado: {editingTicket.subject}</DialogTitle>
          <DialogDescription>Solicitante: {editingTicket.user_name || editingTicket.user_email}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <p className="text-sm text-muted-foreground whitespace-pre-wrap border p-2 rounded-md"><strong>Descrição Original:</strong> {editingTicket.description}</p>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-ticket-status" className="text-right col-span-1">Status</Label>
            <Select value={editedData.status || ''} onValueChange={(value) => onSelectChange('status', value)} disabled={loading}>
              <SelectTrigger id="edit-ticket-status" className="col-span-3"><SelectValue placeholder="Selecione o status" /></SelectTrigger>
              <SelectContent>{ticketStatuses.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-ticket-priority" className="text-right col-span-1">Prioridade</Label>
            <Select value={editedData.priority || ''} onValueChange={(value) => onSelectChange('priority', value)} disabled={loading}>
              <SelectTrigger id="edit-ticket-priority" className="col-span-3"><SelectValue placeholder="Selecione a prioridade" /></SelectTrigger>
              <SelectContent>{ticketPrioritiesText.map(priority => <SelectItem key={priority} value={priority}>{priority}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-ticket-assigned-email" className="text-right col-span-1">Atribuir a (E-mail)</Label>
            <Input 
              id="edit-ticket-assigned-email" 
              name="assigned_to_email" 
              value={assignedUserEmail} 
              onChange={handleAssignedUserEmailChange} 
              className="col-span-3" 
              placeholder="E-mail do usuário (opcional)" 
              disabled={loading} 
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-ticket-solution" className="text-right col-span-1">Notas/Solução</Label>
            <Textarea id="edit-ticket-solution" name="solution_notes" value={editedData.solution_notes || ''} onChange={onInputChange} className="col-span-3 min-h-[100px]" placeholder="Detalhes da resolução ou próximos passos..." disabled={loading} />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild><Button type="button" variant="outline" onClick={() => { setShowModal(false); if (onClose) onClose();}} disabled={loading}>Cancelar</Button></DialogClose>
          <Button type="button" onClick={onSave} disabled={loading}>{loading ? 'Atualizando...' : 'Atualizar Chamado'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditTicketModal;