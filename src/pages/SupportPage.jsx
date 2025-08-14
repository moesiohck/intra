import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BookOpen, Lightbulb, Award } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { ROLES } from '@/config/roles';

import FaqSection from '@/components/support/FaqSection';
import OpenTicketSection from '@/components/support/OpenTicketSection';
import CreateFaqModal from '@/components/support/CreateFaqModal';

const SupportPage = ({ 
  currentUser, 
  faqItems, 
  createFaqHandler, 
  deleteFaqHandler, 
  handleNotImplemented, 
  supabaseClient,
  fetchAllData,
  supportTickets,
  roles,
}) => {
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaDescription, setIdeaDescription] = useState('');
  const [recognitionRecipient, setRecognitionRecipient] = useState('');
  const [recognitionReason, setRecognitionReason] = useState('');
  const [showCreateFaqModal, setShowCreateFaqModal] = useState(false);
  const [newFaqData, setNewFaqData] = useState({ question: '', answer: '' });
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const canManageFaq = currentUser?.role === ROLES.ADMIN || currentUser?.role === ROLES.GERENTE || currentUser?.role === ROLES.DIRETOR;

  const handleSendIdea = async (e) => {
    e.preventDefault();
    if (!supabaseClient) {
      toast({ title: "Erro de Conexão", description: "Supabase não conectado.", variant: "destructive"});
      return;
    }
     if (!ideaTitle || !ideaDescription) {
        toast({ title: "Erro", description: "Título e descrição são obrigatórios para enviar uma ideia.", variant: "destructive"});
        return;
    }
    setLoading(true);
    try {
      const { error } = await supabaseClient.from('ideas').insert([{ 
        title: ideaTitle, 
        description: ideaDescription, 
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        created_at: new Date().toISOString()
      }]);
      if (error) {
        toast({ title: "Erro ao Enviar Ideia", description: error.message, variant: "destructive"});
      } else {
        toast({ title: "Ideia Enviada", description: "Obrigado por sua contribuição!" });
        setIdeaTitle('');
        setIdeaDescription('');
        if(fetchAllData) fetchAllData();
      }
    } catch (error) {
      toast({ title: "Erro Inesperado", description: "Não foi possível enviar a ideia.", variant: "destructive"});
    }
    setLoading(false);
  };

  const handleSendRecognition = async (e) => {
    e.preventDefault();
    if (!supabaseClient) {
      toast({ title: "Erro de Conexão", description: "Supabase não conectado.", variant: "destructive"});
      return;
    }
    if (!recognitionRecipient || !recognitionReason) {
        toast({ title: "Erro", description: "Colega e motivo são obrigatórios para o reconhecimento.", variant: "destructive"});
        return;
    }
    setLoading(true);
    try {
      const { error } = await supabaseClient.from('recognitions').insert([{ 
        recipient_name: recognitionRecipient, 
        reason: recognitionReason, 
        recognized_by_id: currentUser.id,
        recognizer_name: currentUser.full_name,
        created_at: new Date().toISOString()
      }]);
      if (error) {
        toast({ title: "Erro ao Enviar Reconhecimento", description: error.message, variant: "destructive"});
      } else {
        toast({ title: "Reconhecimento Enviado", description: `Obrigado por reconhecer ${recognitionRecipient}!` });
        setRecognitionRecipient('');
        setRecognitionReason('');
        if(fetchAllData) fetchAllData();
      }
    } catch (error) {
      toast({ title: "Erro Inesperado", description: "Não foi possível enviar o reconhecimento.", variant: "destructive"});
    }
    setLoading(false);
  };

  const handleInternalCreateFaq = async () => {
    if (!supabaseClient) {
      toast({ title: "Erro de Conexão", description: "Supabase não conectado.", variant: "destructive"});
      return;
    }
    setLoading(true);
    await createFaqHandler(newFaqData, setNewFaqData, setShowCreateFaqModal); // Passa setShowCreateFaqModal
    setLoading(false);
    if(fetchAllData) fetchAllData();
  };

  const handleInternalDeleteFaq = async (faqId) => {
     if (!supabaseClient) {
      toast({ title: "Erro de Conexão", description: "Supabase não conectado.", variant: "destructive"});
      return;
    }
    setLoading(true);
    await deleteFaqHandler(faqId);
    setLoading(false);
    if(fetchAllData) fetchAllData();
  };

  return (
    <div className="space-y-12">
      <motion.h1 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-3xl font-bold text-foreground"
      >
        Suporte e Recursos
      </motion.h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-8">
          <FaqSection 
            faqItems={faqItems}
            canManageFaq={canManageFaq}
            onAddFaq={() => setShowCreateFaqModal(true)}
            onDeleteFaq={handleInternalDeleteFaq}
            loading={loading || !supabaseClient}
          />

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl p-6 shadow-lg border border-border"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center text-foreground">
              <BookOpen className="w-6 h-6 mr-2 text-primary" />
              Biblioteca de Conhecimento
            </h2>
            <p className="text-muted-foreground mb-4 text-sm">Acesse tutoriais, manuais e documentação técnica essencial para suas atividades.</p>
            <Button onClick={handleNotImplemented} className="w-full" variant="outline" disabled={loading || !supabaseClient}>
              Explorar Biblioteca
            </Button>
          </motion.div>
        </div>

        <div className="space-y-8">
          <OpenTicketSection 
            currentUser={currentUser}
            supabaseClient={supabaseClient}
            fetchAllData={fetchAllData}
            supportTickets={supportTickets}
            roles={roles}
          />
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card rounded-xl p-6 shadow-lg border border-border"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center text-foreground">
              <Lightbulb className="w-6 h-6 mr-2 text-yellow-500" />
              Enviar Ideia ou Sugestão
            </h2>
             <form onSubmit={handleSendIdea} className="space-y-4">
              <div>
                <Label htmlFor="idea-title" className="text-sm font-medium text-foreground">Título da Ideia</Label>
                <Input id="idea-title" value={ideaTitle} onChange={(e) => setIdeaTitle(e.target.value)} placeholder="Ex: Melhoria no processo X" required className="mt-1" disabled={loading || !supabaseClient}/>
              </div>
              <div>
                <Label htmlFor="idea-description" className="text-sm font-medium text-foreground">Descreva sua Ideia</Label>
                <Textarea id="idea-description" value={ideaDescription} onChange={(e) => setIdeaDescription(e.target.value)} placeholder="Como sua ideia pode nos ajudar?" required className="mt-1 min-h-[100px]" disabled={loading || !supabaseClient}/>
              </div>
              <Button type="submit" className="w-full" disabled={loading || !supabaseClient}>{loading ? 'Enviando...' : 'Enviar Ideia'}</Button>
            </form>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card rounded-xl p-6 shadow-lg border border-border"
          >
            <h2 className="text-xl font-bold mb-4 flex items-center text-foreground">
              <Award className="w-6 h-6 mr-2 text-orange-500" />
              Reconhecer um Colega
            </h2>
            <form onSubmit={handleSendRecognition} className="space-y-4">
              <div>
                <Label htmlFor="recognition-recipient" className="text-sm font-medium text-foreground">Nome do Colega</Label>
                <Input id="recognition-recipient" value={recognitionRecipient} onChange={(e) => setRecognitionRecipient(e.target.value)} placeholder="Quem você quer reconhecer?" required className="mt-1" disabled={loading || !supabaseClient}/>
              </div>
              <div>
                <Label htmlFor="recognition-reason" className="text-sm font-medium text-foreground">Motivo do Reconhecimento</Label>
                <Textarea id="recognition-reason" value={recognitionReason} onChange={(e) => setRecognitionReason(e.target.value)} placeholder="Por que essa pessoa merece reconhecimento?" required className="mt-1 min-h-[100px]" disabled={loading || !supabaseClient}/>
              </div>
              <Button type="submit" className="w-full" variant="outline" disabled={loading || !supabaseClient}>{loading ? 'Enviando...' : 'Enviar Reconhecimento'}</Button>
            </form>
          </motion.div>
        </div>
      </div>
      
      <CreateFaqModal 
        showModal={showCreateFaqModal}
        setShowModal={setShowCreateFaqModal}
        newFaqData={newFaqData}
        setNewFaqData={setNewFaqData}
        onCreateFaq={handleInternalCreateFaq}
        loading={loading || !supabaseClient}
      />
    </div>
  );
};

export default SupportPage;