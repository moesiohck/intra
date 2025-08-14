import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { motion } from 'framer-motion';
import { Edit, User, Camera, Save, Trash2, KeyRound, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { ROLES, hasPermission } from '@/config/roles';

const ManageUsersPage = ({ allUsers, onUpdateUser, onDeleteUser, currentUserRole }) => {
  const [users, setUsers] = useState(allUsers);
  const [editingUser, setEditingUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editedUserData, setEditedUserData] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setUsers(allUsers);
  }, [allUsers]);

  const resetEditModalState = () => {
    setEditingUser(null);
    setEditedUserData(null);
    setAvatarPreview(null);
    setAvatarFile(null);
    setNewPassword('');
    setConfirmNewPassword('');
    setShowNewPassword(false);
    setShowConfirmNewPassword(false);
    setShowEditModal(false);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setEditedUserData({ 
        id: user.id,
        fullName: user.full_name, 
        email: user.email, 
        originalEmail: user.email, 
        role: user.role, 
        avatarUrl: user.avatar_url 
    });
    setAvatarPreview(user.avatar_url);
    setAvatarFile(null);
    setNewPassword('');
    setConfirmNewPassword('');
    setShowEditModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedUserData(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (value) => {
    setEditedUserData(prev => ({ ...prev, role: value }));
  };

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
      setAvatarPreview(editedUserData?.avatarUrl || null);
    }
  };

  const handleSaveChanges = async () => {
    if (newPassword && newPassword !== confirmNewPassword) {
      toast({ title: "Erro de Senha", description: "As novas senhas não coincidem.", variant: "destructive" });
      return;
    }
    if (newPassword && newPassword.length < 6) {
      toast({ title: "Senha Fraca", description: "A nova senha deve ter pelo menos 6 caracteres.", variant: "destructive" });
      return;
    }

    const dataToUpdate = { ...editedUserData };
    if (newPassword) {
      dataToUpdate.password = newPassword;
    }

    setLoading(true);
    try {
        await onUpdateUser(dataToUpdate, avatarFile);
    } finally {
        setLoading(false); 
        resetEditModalState(); 
    }
  };
  
  const handleConfirmDelete = async (userId) => {
    if (!hasPermission(currentUserRole, 'canDeleteUsers')) {
        toast({ title: "Acesso Negado", description: "Você não tem permissão para excluir usuários.", variant: "destructive"});
        return;
    }
    const userToDelete = users.find(u => u.id === userId);
    if (userToDelete?.email === "moesio.diogo@niceplanet.com.br"){
        toast({ title: "Ação Inválida", description: "O administrador principal não pode ser excluído.", variant: "destructive"});
        return;
    }
    setLoading(true);
    await onDeleteUser(userId);
    setLoading(false);
  };

  const availableRoles = Object.values(ROLES);
  const canResetUserPassword = hasPermission(currentUserRole, 'canResetPasswords');


  return (
    <div className="space-y-8">
      <motion.h1 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-3xl font-bold text-foreground"
      >
        Gerenciar Usuários Ativos
      </motion.h1>

      {users.length === 0 ? (
        <p className="text-muted-foreground">Nenhum usuário ativo encontrado.</p>
      ) : (
        <div className="bg-card rounded-xl shadow-lg border border-border overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-secondary">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Foto</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Nome Completo</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">E-mail</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Cargo</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt={user.full_name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-foreground font-bold">
                        {user.full_name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{user.full_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{user.role}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <Button variant="outline" size="icon" onClick={() => handleEditUser(user)} className="text-primary hover:text-primary/80">
                      <Edit className="h-4 w-4" />
                    </Button>
                     <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button variant="destructive" size="icon" disabled={(user.email === "moesio.diogo@niceplanet.com.br") || loading}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Você tem certeza absoluta?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação não pode ser desfeita. Isso irá excluir permanentemente o usuário <strong className="text-foreground">{user.full_name}</strong> e todos os seus dados associados do sistema de autenticação e da base de dados.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleConfirmDelete(user.id)} disabled={loading} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                            {loading ? 'Excluindo...' : 'Sim, excluir usuário'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingUser && editedUserData && (
        <Dialog open={showEditModal} onOpenChange={(isOpen) => { if (!isOpen) resetEditModalState(); else setShowEditModal(true); }}>
          <DialogContent className="sm:max-w-lg z-[100] overflow-visible">
            <DialogHeader>
              <DialogTitle>Editar Usuário: {editingUser.full_name}</DialogTitle>
              <DialogDescription>
                Atualize as informações do usuário abaixo. A alteração de e-mail requer cuidado.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="flex flex-col items-center space-y-3">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-primary/30">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-secondary flex items-center justify-center">
                      <User className="w-12 h-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <Input id="avatar-edit" type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" disabled={loading} />
                <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById('avatar-edit').click()} disabled={loading}>
                  <Camera className="w-4 h-4 mr-2" />
                  Alterar Foto
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <Label htmlFor="fullName" className="text-left">Nome Completo</Label>
                <Input id="fullName" name="fullName" value={editedUserData.fullName} onChange={handleInputChange} disabled={loading} />
              </div>
              <div className="grid grid-cols-1 gap-2">
                <Label htmlFor="email" className="text-left">E-mail</Label>
                <Input id="email" name="email" type="email" value={editedUserData.email} onChange={handleInputChange} disabled={loading || (editingUser.email === "moesio.diogo@niceplanet.com.br")} />
              </div>
              <div className="grid grid-cols-1 gap-2">
                <Label htmlFor="role" className="text-left">Cargo</Label>
                <Select value={editedUserData.role} onValueChange={handleRoleChange} disabled={loading || (editingUser.email === "moesio.diogo@niceplanet.com.br")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o cargo" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRoles.map(roleValue => (
                        <SelectItem key={roleValue} value={roleValue}>{roleValue}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {canResetUserPassword && editingUser.email !== "moesio.diogo@niceplanet.com.br" && (
                <>
                  <hr className="my-4 border-border"/>
                  <p className="text-sm text-muted-foreground text-center mb-2">Alterar Senha (opcional)</p>
                  <div className="grid grid-cols-1 gap-2">
                    <Label htmlFor="newPassword" className="text-left">Nova Senha</Label>
                    <div className="relative">
                      <Input id="newPassword" name="newPassword" type={showNewPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Mínimo 6 caracteres" disabled={loading} />
                       <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => setShowNewPassword(!showNewPassword)} disabled={loading} >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <Label htmlFor="confirmNewPassword" className="text-left">Confirmar Nova Senha</Label>
                     <div className="relative">
                      <Input id="confirmNewPassword" name="confirmNewPassword" type={showConfirmNewPassword ? "text" : "password"} value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} placeholder="Confirme a nova senha" disabled={loading} />
                      <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)} disabled={loading} >
                        {showConfirmNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" onClick={resetEditModalState} disabled={loading}>Cancelar</Button>
              </DialogClose>
              <Button type="button" onClick={handleSaveChanges} disabled={loading}>
                <Save className="w-4 h-4 mr-2" /> {loading ? 'Salvando...' : 'Salvar Alterações'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default ManageUsersPage;