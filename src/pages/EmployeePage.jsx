import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, FilePlus, Download, Award, Star, BookOpen, Edit, Camera, Save, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';

const EmployeePage = ({ currentUser, userRequests, createRequestHandler, handleNotImplemented, onUpdateProfile }) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showCreateRequestModal, setShowCreateRequestModal] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    avatarUrl: '',
  });
  const [avatarFile, setAvatarFile] = useState(null); 
  const [avatarPreview, setAvatarPreview] = useState('');
  const [newRequestData, setNewRequestData] = useState({ type: 'Férias', description: '', startDate: '', endDate: '' });
  const { toast } = useToast();
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingRequest, setLoadingRequest] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setProfileData({
        fullName: currentUser.full_name || '',
        email: currentUser.email || '',
        avatarUrl: currentUser.avatar_url || '',
      });
      setAvatarPreview(currentUser.avatar_url || '');
      setAvatarFile(null);
    }
  }, [currentUser]);


  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setAvatarFile(file); 
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      toast({ title: "Arquivo Inválido", description: "Por favor, selecione um arquivo de imagem.", variant: "destructive" });
      setAvatarFile(null);
      setAvatarPreview(profileData.avatarUrl || ''); 
      e.target.value = null;
    }
  };

  const handleProfileInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({...prev, [name]: value}));
  };
  
  const handleSaveProfile = async () => {
    if (!onUpdateProfile) {
        toast({ title: "Erro", description: "Função de atualização de perfil não disponível.", variant: "destructive" });
        return;
    }
    setLoadingProfile(true);
    try {
      const result = await onUpdateProfile(profileData, avatarFile); 
      if (result && result.success) {
        setIsEditingProfile(false);
      }
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);
      toast({ title: "Erro ao Salvar", description: `Não foi possível salvar o perfil: ${error.message || 'Erro desconhecido.'}`, variant: "destructive" });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleInternalCreateRequest = async () => {
    if (!createRequestHandler) {
      toast({ title: "Erro", description: "Função de criar solicitação não disponível.", variant: "destructive" });
      return;
    }
    setLoadingRequest(true);
    try {
      const result = await createRequestHandler(newRequestData, setNewRequestData, setShowCreateRequestModal);
      if (result && result.success) {
        setShowCreateRequestModal(false);
        setNewRequestData({ type: 'Férias', description: '', startDate: '', endDate: '' });
      }
    } catch (error) {
      console.error("Erro ao criar solicitação:", error);
      toast({ title: "Erro ao Criar Solicitação", description: `Não foi possível criar a solicitação: ${error.message || 'Erro desconhecido.'}`, variant: "destructive" });
    } finally {
      setLoadingRequest(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="flex justify-center items-center h-full">
        <p>Carregando dados do funcionário...</p>
      </div>
    );
  }

  const employeeActions = [
    { title: "Meus Dados", icon: User, description: "Informações pessoais e profissionais", action: () => setIsEditingProfile(true) },
    { title: "Minhas Solicitações", icon: FilePlus, description: "Férias, atestados e reembolsos", action: () => setShowCreateRequestModal(true) },
    { title: "Meus Documentos", icon: Download, description: "Holerites, declarações e contratos", action: () => handleNotImplemented() },
    { title: "Meus Benefícios", icon: Award, description: "Plano de saúde, VR e outros", action: () => handleNotImplemented() },
    { title: "Minhas Avaliações", icon: Star, description: "Performance e feedback", action: () => handleNotImplemented() },
    { title: "Meus Treinamentos", icon: BookOpen, description: "Cursos e certificações", action: () => handleNotImplemented() }
  ];

  return (
    <div className="space-y-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-xl p-8 shadow-lg border border-border flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6"
      >
        <div className="relative">
          {currentUser.avatar_url ? (
            <img src={currentUser.avatar_url} alt={currentUser.full_name || 'Avatar'} className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-primary/30" />
          ) : (
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-primary flex items-center justify-center text-white text-4xl md:text-5xl font-bold">
              {(currentUser.full_name || 'U').charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold text-foreground">{currentUser.full_name || 'Usuário'}</h1>
          <p className="text-muted-foreground">{currentUser.email || 'email@exemplo.com'}</p>
          <p className="text-sm text-primary font-medium">{currentUser.role || 'Colaborador'}</p>
        </div>
         <Button onClick={() => setIsEditingProfile(true)} variant="outline" size="sm" className="mt-4 md:mt-0 md:ml-auto">
            <Edit className="w-4 h-4 mr-2"/> Editar Perfil
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employeeActions.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="bg-card rounded-xl p-6 shadow-lg border border-border card-hover cursor-pointer flex flex-col"
            onClick={item.action}
          >
            <div className="flex-grow">
                <item.icon className="w-10 h-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2 text-foreground">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.description}</p>
            </div>
            <Button variant="outline" className="w-full mt-4">Acessar</Button>
          </motion.div>
        ))}
      </div>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="text-2xl font-bold mb-6 text-foreground">Minhas Solicitações Recentes</h2>
        {userRequests && userRequests.length === 0 ? (
          <p className="text-muted-foreground">Você ainda não fez nenhuma solicitação.</p>
        ) : (
           <div className="bg-card rounded-xl shadow-lg border border-border overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-secondary">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Tipo</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Data Solicitação</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Período</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-border">
                {userRequests && userRequests.slice(0, 5).map((request) => (
                  <tr key={request.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{request.type}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{new Date(request.request_date).toLocaleDateString('pt-BR')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {request.start_date && request.end_date ? `${new Date(request.start_date).toLocaleDateString('pt-BR')} - ${new Date(request.end_date).toLocaleDateString('pt-BR')}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            request.status === 'Aprovada' ? 'bg-green-100 text-green-800 dark:bg-green-700/30 dark:text-green-300' :
                            request.status === 'Rejeitada' ? 'bg-red-100 text-red-800 dark:bg-red-700/30 dark:text-red-300' :
                            'bg-yellow-100 text-yellow-800 dark:bg-yellow-700/30 dark:text-yellow-300'
                        }`}>
                            {request.status}
                        </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.section>

      <Dialog open={isEditingProfile} onOpenChange={(isOpen) => { if (!loadingProfile) setIsEditingProfile(isOpen); }}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Editar Perfil</DialogTitle>
            <DialogDescription>
              Atualize suas informações pessoais.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex flex-col items-center space-y-3">
                <div className="relative w-32 h-32 rounded-full overflow-hidden border-2 border-primary/30">
                {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar Preview" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-secondary flex items-center justify-center">
                    <User className="w-16 h-16 text-muted-foreground" />
                    </div>
                )}
                </div>
                <Input id="avatar-profile" type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" disabled={loadingProfile} />
                <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById('avatar-profile').click()} disabled={loadingProfile}>
                <Camera className="w-4 h-4 mr-2" />
                Alterar Foto
                </Button>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="profile-fullName" className="text-right">
                Nome
              </Label>
              <Input id="profile-fullName" name="fullName" value={profileData.fullName} onChange={handleProfileInputChange} className="col-span-3" disabled={loadingProfile} />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="profile-email" className="text-right">
                E-mail
              </Label>
              <Input id="profile-email" name="email" type="email" value={profileData.email} className="col-span-3" disabled />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={loadingProfile}>Cancelar</Button>
            </DialogClose>
            <Button type="button" onClick={handleSaveProfile} disabled={loadingProfile}>
                {loadingProfile ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Salvando...</> : <><Save className="w-4 h-4 mr-2" />Salvar Alterações</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreateRequestModal} onOpenChange={(isOpen) => { if (!loadingRequest) setShowCreateRequestModal(isOpen);}}>
            <DialogContent className="sm:max-w-[525px]">
                <DialogHeader>
                    <DialogTitle>Nova Solicitação</DialogTitle>
                    <DialogDescription>
                        Preencha os detalhes da sua solicitação.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="request-type-modal" className="text-right">
                            Tipo
                        </Label>
                        <select 
                            id="request-type-modal" 
                            value={newRequestData.type} 
                            onChange={(e) => setNewRequestData({ ...newRequestData, type: e.target.value })} 
                            className="col-span-3 border border-input bg-background rounded-md px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            disabled={loadingRequest}
                        >
                            <option value="Férias">Férias</option>
                            <option value="Atestado">Atestado Médico</option>
                            <option value="Reembolso">Reembolso</option>
                            <option value="Outro">Outro</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="request-start-date-modal" className="text-right">
                            Data Início
                        </Label>
                        <Input id="request-start-date-modal" type="date" value={newRequestData.startDate} onChange={(e) => setNewRequestData({ ...newRequestData, startDate: e.target.value })} className="col-span-3" disabled={loadingRequest} />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="request-end-date-modal" className="text-right">
                            Data Fim
                        </Label>
                        <Input id="request-end-date-modal" type="date" value={newRequestData.endDate} onChange={(e) => setNewRequestData({ ...newRequestData, endDate: e.target.value })} className="col-span-3" disabled={loadingRequest} />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="request-description-modal" className="text-right">
                            Descrição
                        </Label>
                        <Textarea id="request-description-modal" value={newRequestData.description} onChange={(e) => setNewRequestData({ ...newRequestData, description: e.target.value })} className="col-span-3 min-h-[100px] flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" disabled={loadingRequest} />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline" disabled={loadingRequest}>Cancelar</Button>
                    </DialogClose>
                    <Button type="button" onClick={handleInternalCreateRequest} disabled={loadingRequest}>
                        {loadingRequest ?  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Enviando...</> : 'Enviar Solicitação'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    </div>
  );
};

export default EmployeePage;