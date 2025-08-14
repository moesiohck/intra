import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';

const CreateFaqModal = ({ 
  showModal, 
  setShowModal, 
  newFaqData, 
  setNewFaqData, 
  onCreateFaq, 
  loading 
}) => {
  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Adicionar Novo FAQ</DialogTitle>
          <DialogDescription>
            Preencha os campos para adicionar uma nova pergunta frequente.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="faq-question-modal" className="text-right">
              Pergunta
            </Label>
            <Input id="faq-question-modal" value={newFaqData.question} onChange={(e) => setNewFaqData({...newFaqData, question: e.target.value})} className="col-span-3" disabled={loading} />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="faq-answer-modal" className="text-right">
              Resposta
            </Label>
            <Textarea id="faq-answer-modal" value={newFaqData.answer} onChange={(e) => setNewFaqData({...newFaqData, answer: e.target.value})} className="col-span-3 min-h-[100px]" disabled={loading} />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={loading}>Cancelar</Button>
          </DialogClose>
          <Button type="button" onClick={onCreateFaq} disabled={loading}>
            {loading ? 'Adicionando...' : 'Adicionar FAQ'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateFaqModal;