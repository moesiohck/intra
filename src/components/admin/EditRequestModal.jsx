import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';

const requestTypes = ["Férias", "Atestado Médico", "Licença", "Trabalho Remoto", "Outro"];
const requestStatuses = ["Pendente", "Aprovada", "Rejeitada", "Em Análise"];

const EditRequestModal = ({ 
  showModal, 
  setShowModal, 
  editingRequest, 
  editedData, 
  onInputChange, 
  onSelectChange, 
  onSave, 
  loading,
  onClose 
}) => {
  if (!editingRequest) return null;

  return (
    <Dialog open={showModal} onOpenChange={(isOpen) => { setShowModal(isOpen); if (!isOpen && onClose) onClose(); }}>
      <DialogContent className="sm:max-w-lg z-[100]">
        <DialogHeader>
          <DialogTitle>Editar Solicitação de: {editingRequest.user_name}</DialogTitle>
          <DialogDescription>Atualize os detalhes da solicitação abaixo.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-request-type" className="text-right col-span-1">Tipo</Label>
            <Select value={editedData.type} onValueChange={(value) => onSelectChange('type', value)} disabled={loading}>
              <SelectTrigger id="edit-request-type" className="col-span-3"><SelectValue /></SelectTrigger>
              <SelectContent>{requestTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-request-description" className="text-right col-span-1">Descrição</Label>
            <Textarea id="edit-request-description" name="description" value={editedData.description} onChange={onInputChange} className="col-span-3 min-h-[80px]" disabled={loading} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-request-startDate" className="text-right col-span-1">Data Início</Label>
            <Input id="edit-request-startDate" name="startDate" type="date" value={editedData.startDate} onChange={onInputChange} className="col-span-3" disabled={loading} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-request-endDate" className="text-right col-span-1">Data Fim</Label>
            <Input id="edit-request-endDate" name="endDate" type="date" value={editedData.endDate} onChange={onInputChange} className="col-span-3" disabled={loading} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-request-status" className="text-right col-span-1">Status</Label>
            <Select value={editedData.status} onValueChange={(value) => onSelectChange('status', value)} disabled={loading}>
              <SelectTrigger id="edit-request-status" className="col-span-3"><SelectValue /></SelectTrigger>
              <SelectContent>{requestStatuses.map(status => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="edit-request-admin_notes" className="text-right col-span-1">Notas Admin</Label>
            <Textarea id="edit-request-admin_notes" name="admin_notes" value={editedData.admin_notes} onChange={onInputChange} className="col-span-3 min-h-[60px]" placeholder="Notas internas (opcional)" disabled={loading} />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild><Button type="button" variant="outline" onClick={() => { setShowModal(false); if(onClose) onClose();}} disabled={loading}>Cancelar</Button></DialogClose>
          <Button type="button" onClick={onSave} disabled={loading}>{loading ? 'Salvando...' : 'Salvar Alterações'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditRequestModal;