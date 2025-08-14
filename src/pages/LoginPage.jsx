import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LogIn, Sun, Moon, Loader2 } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

const LoginPage = ({ onLogin, onShowRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { isDarkMode, toggleDarkMode } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onLogin(email, password);
    } finally {
      setLoading(false);
    }
  };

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
        initial={{ opacity: 0, y: -30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "circOut" }}
        className="relative bg-white/25 dark:bg-black/40 backdrop-blur-xl p-6 sm:p-8 md:p-10 rounded-2xl shadow-2xl w-full max-w-sm sm:max-w-md z-10 border border-white/20"
      >
        <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            aria-label={isDarkMode ? "Mudar para tema claro" : "Mudar para tema escuro"}
        >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <div className="text-center mb-6 sm:mb-8">
          <LogIn className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-primary mb-3 sm:mb-4" />
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Bem-vindo à Intranet</h1>
          <p className="text-muted-foreground mt-1 sm:mt-2 text-sm sm:text-base">Faça login para continuar.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          <div>
            <Label htmlFor="email-login" className="block text-xs sm:text-sm font-medium text-foreground">E-mail Corporativo</Label>
            <Input
              id="email-login"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full text-sm"
              placeholder="seu.email@niceplanet.com.br"
              disabled={loading}
            />
          </div>
          <div>
            <Label htmlFor="password-login" className="block text-xs sm:text-sm font-medium text-foreground">Senha</Label>
            <div className="relative">
              <Input
                id="password-login"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 w-full text-sm"
                placeholder="Sua senha"
                disabled={loading}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 sm:h-7 sm:w-7 text-muted-foreground hover:text-foreground"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5 sm:h-4 sm:h-4" /> : <Eye className="h-3.5 w-3.5 sm:h-4 sm:h-4" />}
              </Button>
            </div>
          </div>
          <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-base sm:text-lg py-2.5 sm:py-3 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 ease-in-out" disabled={loading}>
            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Entrando...</> : 'Entrar'}
          </Button>
        </form>
        <p className="mt-6 sm:mt-8 text-center text-xs sm:text-sm text-muted-foreground">
          Não tem uma conta?{' '}
          <Button variant="link" onClick={onShowRegister} className="font-medium text-primary hover:text-primary/80 p-0 h-auto text-xs sm:text-sm" disabled={loading}>
            Solicite seu cadastro
          </Button>
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;