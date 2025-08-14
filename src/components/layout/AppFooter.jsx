import React from 'react';

const AppFooter = ({ handleNotImplemented, setActiveSection }) => {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div>
            <span className="text-base font-bold text-foreground">NicePlanet Intranet</span>
            <p className="mt-2 text-muted-foreground">Conectando equipes, impulsionando resultados.</p>
          </div>
          <div>
            <span className="font-semibold text-foreground">Links Úteis</span>
            <div className="mt-2 space-y-1">
              <a href="#" onClick={(e)=>{e.preventDefault(); handleNotImplemented();}} className="text-muted-foreground hover:text-primary block">E-mail Corporativo</a>
              <a href="#" onClick={(e)=>{e.preventDefault(); handleNotImplemented();}} className="text-muted-foreground hover:text-primary block">ClickUp</a>
              <a href="#" onClick={(e)=>{e.preventDefault(); handleNotImplemented();}} className="text-muted-foreground hover:text-primary block">Políticas Internas</a>
            </div>
          </div>
          <div>
            <span className="font-semibold text-foreground">Suporte</span>
            <div className="mt-2 space-y-1">
               <a href="#" onClick={(e)=>{e.preventDefault(); setActiveSection('support');}} className="text-muted-foreground hover:text-primary block">FAQ</a>
               <a href="#" onClick={(e)=>{e.preventDefault(); setActiveSection('support');}} className="text-muted-foreground hover:text-primary block">Abrir Chamado</a>
               <a href="#" onClick={(e)=>{e.preventDefault(); setActiveSection('support');}} className="text-muted-foreground hover:text-primary block">Biblioteca</a>
            </div>
          </div>
          <div>
            <span className="font-semibold text-foreground">Contato</span>
            <div className="mt-2 space-y-1">
              <p className="text-muted-foreground">suporte@niceplanet.com.br</p>
              <p className="text-muted-foreground">(XX) XXXX-XXXX</p>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border">
          <p className="text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} NicePlanet. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default AppFooter;