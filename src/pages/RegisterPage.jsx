import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import { motion } from 'framer-motion';
import { UserPlus, Eye, EyeOff, Camera, Sun, Moon, Loader2 } from 'lucide-react';
import { ROLES } from '@/config/roles';
import { useTheme } from '@/hooks/useTheme';

const RegisterPage = ({ onRegisterRequest, onShowLogin }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState(ROLES.COLABORADOR);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { isDarkMode, toggleDarkMode } = useTheme();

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
        toast({ title: "Arquivo Inválido", description: "Por favor, selecione um arquivo de imagem.", variant: "destructive"});
        setAvatarFile(null);
        setAvatarPreview(null);
        e.target.value = null; 
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: "Erro no Cadastro", description: "As senhas não coincidem.", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Senha Fraca", description: "A senha deve ter pelo menos 6 caracteres.", variant: "destructive" });
      return;
    }
    
    const emailRegex = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)?niceplanet\.com\.br$/;
    if (!emailRegex.test(email)) {
        toast({ title: "Erro no Cadastro", description: "Por favor, use um e-mail corporativo válido (ex: seu.nome@niceplanet.com.br ou seu.nome@subdominio.niceplanet.com.br).", variant: "destructive" });
        return;
    }
    
    setLoading(true);
    try {
      const newUser = {
        fullName,
        email,
        password,
        avatarUrl: null, 
        role: role, 
      };
      await onRegisterRequest(newUser, avatarFile); 
    } catch (error) {
      console.error("Erro durante a solicitação de registro:", error);
      toast({ title: "Erro Inesperado", description: "Ocorreu um erro ao processar sua solicitação. Tente novamente.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };
  
  const availableRolesForRegistration = Object.values(ROLES).filter(r => r !== ROLES.ADMIN);

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center p-4 transition-colors duration-300 relative"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1531297484001-80022131f5a1?q=80&w=2940&auto=format&fit=crop')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0 bg-black/30 dark:bg-black/50"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "circOut" }}
        className="relative bg-white/25 dark:bg-black/40 backdrop-blur-xl p-4 sm:p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-md md:max-w-4xl flex flex-col md:flex-row items-stretch overflow-hidden z-10 border border-white/20"
      >
        <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className="absolute top-2 right-2 sm:top-4 sm:right-4 text-muted-foreground hover:text-foreground z-10"
            aria-label={isDarkMode ? "Mudar para tema claro" : "Mudar para tema escuro"}
        >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <div className="md:w-2/5 flex flex-col justify-center items-center text-center p-3 sm:p-4 md:p-6 order-1">
          <UserPlus className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-primary mb-1.5 sm:mb-2 md:mb-3" />
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-1 sm:mb-1.5 md:mb-2">Bem-vindo(a)!</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mb-2 sm:mb-3 md:mb-4">Solicite seu acesso à Intranet NicePlanet.</p>
          <div className="w-full aspect-square max-h-[160px] sm:max-h-[200px] md:max-h-[280px] overflow-hidden rounded-lg">
            <img 
              src="https://iili.io/FCc9IKF.png" 
              alt="Boas-vindas NicePlanet Intranet" 
              className="w-full h-full object-cover" 
            />
          </div>
        </div>

        <div className="md:w-3/5 p-3 sm:p-4 md:p-6 flex flex-col justify-center order-2">
          <h2 className="text-base sm:text-lg md:text-xl font-semibold text-foreground mb-2 sm:mb-3 md:mb-4 text-center">Crie sua Conta</h2>
          <form onSubmit={handleSubmit} className="space-y-1.5 sm:space-y-2 md:space-y-3">
            <div className="flex flex-col items-center space-y-1">
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full overflow-hidden border-2 border-primary/30">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-secondary flex items-center justify-center">
                    <Camera className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-muted-foreground" />
                  </div>
                )}
              </div>
              <Input id="avatar-register" type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" disabled={loading} />
              <Button type="button" variant="outline" size="sm" className="text-xs px-2 py-1 h-auto" onClick={() => document.getElementById('avatar-register').click()} disabled={loading}>
                <Camera className="w-3 h-3 mr-1" />
                Foto
              </Button>
            </div>
            <div>
              <Label htmlFor="fullName-register" className="block text-xs font-medium text-foreground">Nome Completo</Label>
              <Input
                id="fullName-register"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-0.5 w-full text-xs py-1.5 px-2.5"
                placeholder="Seu nome completo"
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="email-register" className="block text-xs font-medium text-foreground">E-mail Corporativo</Label>
              <Input
                id="email-register"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-0.5 w-full text-xs py-1.5 px-2.5"
                placeholder="seu.email@niceplanet.com.br"
                disabled={loading}
              />
            </div>
            <div>
              <Label htmlFor="role-register" className="block text-xs font-medium text-foreground">Cargo Solicitado</Label>
              <Select value={role} onValueChange={setRole} disabled={loading}>
                  <SelectTrigger className="mt-0.5 w-full text-xs py-1.5 px-2.5 h-auto min-h-[32px]">
                      <SelectValue placeholder="Selecione seu cargo" />
                  </SelectTrigger>
                  <SelectContent>
                      {availableRolesForRegistration.map(r => <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>)}
                  </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="password-register" className="block text-xs font-medium text-foreground">Senha</Label>
              <div className="relative">
                <Input
                  id="password-register"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-0.5 w-full text-xs py-1.5 px-2.5"
                  placeholder="Mín. 6 caracteres"
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor="confirmPassword-register" className="block text-xs font-medium text-foreground">Confirmar Senha</Label>
              <div className="relative">
                <Input
                  id="confirmPassword-register"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="mt-0.5 w-full text-xs py-1.5 px-2.5"
                  placeholder="Confirme sua senha"
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={loading}
                >
                  {showConfirmPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-700 text-primary-foreground text-sm py-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105" disabled={loading}>
              {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando Solicitação...</> : 'Solicitar Cadastro'}
            </Button>
          </form>
          <p className="mt-3 sm:mt-4 text-center text-xs text-muted-foreground">
            Já tem uma conta?{' '}
            <Button variant="link" onClick={onShowLogin} className="font-medium text-primary hover:text-primary/80 p-0 h-auto text-xs" disabled={loading}>
              Faça login aqui
            </Button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;