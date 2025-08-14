
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Calendar, TrendingUp, FileText, ExternalLink, ChevronRight, Clock, Image as ImageIcon, Users, CalendarDays, CheckCircle, AlertTriangle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area'; 
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';

import emailLogo from '@/assets/icons/gmail.png';
import clickupLogo from '@/assets/icons/clickup.png';
import smgeoLogo from '@/assets/icons/smgeodireto.png';
import driveLogo from '@/assets/icons/drive.png'; // Adicione o drive se tiver

const SAO_PAULO_TIMEZONE = 'America/Sao_Paulo';

const HomePage = ({ handleNotImplemented, newsItems, events, currentUser, setActiveSection }) => {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [selectedNews, setSelectedNews] = useState(null);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); 
    return () => clearInterval(timer);
  }, []);

  const banners = [
    {
      title: "Bem-vindo à Nossa Intranet",
      subtitle: "Conectando equipes, impulsionando resultados",
      image: "Vibrant and modern open-plan office with diverse team collaborating on computers",
      gradient: "from-blue-600 to-purple-600"
    },
    {
      title: "Inovação em Cada Projeto",
      subtitle: "Transformando ideias em realidade",
      image: "Close-up of a complex circuit board with glowing lights, representing innovation and technology",
      gradient: "from-purple-600 to-pink-600"
    },
    {
      title: "Crescimento Sustentável",
      subtitle: "Construindo o futuro juntos",
      image: "Lush green plant sprouting from a pile of coins, symbolizing sustainable growth and business success",
      gradient: "from-green-600 to-blue-600"
    }
  ];

  const quickLinks = [
  { image: emailLogo, title: "E-mail Corporativo", description: "Acesse sua caixa de entrada", color: "bg-blue-100", link: "https://gmail.com/" },
  { image: clickupLogo, title: "ClickUp", description: "Gestão de projetos", color: "bg-purple-100", link: "https://app.clickup.com/" },
  { image: smgeoLogo, title: "SMGEO Direto", description: "Sistema de gestão", color: "bg-teal-950", link: "https://direto.smgeo.com.br/login" },
  { image: driveLogo, title: "Google Drive", description: "Biblioteca de arquivos", color: "bg-green-600", link: "#" },
];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  const openExternalLink = (url) => {
    if (url === "#") {
        handleNotImplemented();
    } else {
        window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const formatDate = (dateString, includeTime = true) => {
    if (!dateString) return "Data inválida";
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) throw new Error("Data inválida no objeto Date");

        const options = {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            timeZone: SAO_PAULO_TIMEZONE, 
            ...(includeTime && { hour: '2-digit', minute: '2-digit', hour12: false })
        };
        let formatted = date.toLocaleDateString('pt-BR', options);
        if (includeTime) {
            formatted = formatted.replace(' ', ' às '); 
        }
        return formatted;
    } catch (error) {
        console.error("Erro ao formatar data:", dateString, error);
        return "Data inválida";
    }
  };
  
  const handleNewsClick = (newsItem) => {
    setSelectedNews(newsItem);
    setShowNewsModal(true);
  };

  const allEventsSorted = events 
    ? [...events].sort((a, b) => new Date(a.start_time) - new Date(b.start_time)) 
    : [];
    
  const getEventStatus = (event) => {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: SAO_PAULO_TIMEZONE }));
    const startTime = new Date(new Date(event.start_time).toLocaleString('en-US', { timeZone: SAO_PAULO_TIMEZONE }));
    const endTime = new Date(new Date(event.end_time).toLocaleString('en-US', { timeZone: SAO_PAULO_TIMEZONE }));
    
    if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
        return { text: "Data Inválida", icon: AlertTriangle, color: "text-red-500" };
    }

    if (now > endTime) return { text: "Finalizado", icon: CheckCircle, color: "text-green-500" };
    if (now >= startTime && now <= endTime) return { text: "Em Andamento", icon: Clock, color: "text-yellow-500" };
    if (now < startTime) return { text: "Em Breve", icon: Sparkles, color: "text-purple-500" };
    return { text: "Agendado", icon: CalendarDays, color: "text-blue-500" }; // Fallback, should be covered by "Em Breve"
  };


  return (
    <div className="space-y-8">
      <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden shadow-xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBanner}
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -200 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className={`absolute inset-0 bg-gradient-to-r ${banners[currentBanner].gradient}`}
          >
            <div className="absolute inset-0 bg-black/30" />
            
            {currentBanner === 0 && (
              <img 
                className="absolute inset-0 w-full h-full object-cover mix-blend-overlay"
                alt={banners[0].title}
               src="https://iili.io/FtlchFt.png" />
            )}
            {currentBanner === 1 && (
              <img 
                className="absolute inset-0 w-full h-full object-cover mix-blend-overlay"
                alt={banners[1].title}
               src="https://iili.io/FtlchFt.png" />
            )}
            {currentBanner === 2 && (
              <img 
                className="absolute inset-0 w-full h-full object-cover mix-blend-overlay"
                alt={banners[2].title}
               src="https://iili.io/Ftl1RP2.webp" />
            )}

            <div className="relative h-full flex flex-col items-center justify-center text-center text-white p-4 sm:p-8">
              <motion.h1 
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 sm:mb-4"
              >
                {banners[currentBanner].title}
              </motion.h1>
              <motion.p 
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="text-base sm:text-lg md:text-xl opacity-90"
              >
                {banners[currentBanner].subtitle}
              </motion.p>
            </div>
          </motion.div>
        </AnimatePresence>
        
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBanner(index)}
              className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                index === currentBanner ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/75'
              }`}
              aria-label={`Ir para banner ${index + 1}`}
            />
          ))}
        </div>
      </div>

      <div>
  <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-foreground">Links Rápidos</h2>
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
    {quickLinks.map((link, index) => (
      <motion.div
        key={index}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1, duration: 0.4 }}
        className="card-hover"
      >
        <div className="bg-card rounded-xl p-4 sm:p-6 shadow-lg border border-border h-full flex flex-col justify-between">
          <div>
            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center mb-3 sm:mb-4 ${link.color}`}>
              <img 
                src={link.image} 
                alt={link.title} 
                className="w-6 h-6 sm:w-7 sm:h-7 object-contain"
              />
            </div>
            <h3 className="font-semibold text-base sm:text-lg mb-1 sm:mb-2 text-foreground">{link.title}</h3>
            <p className="text-muted-foreground text-xs sm:text-sm mb-3 sm:mb-4">{link.description}</p>
          </div>
          <Button 
            onClick={() => openExternalLink(link.link)}
            className="w-full mt-auto text-xs sm:text-sm"
            variant="outline"
            size="sm"
          >
            Acessar <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4 ml-1 sm:ml-2" />
          </Button>
        </div>
      </motion.div>
    ))}
  </div>
</div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">Últimas Notícias</h2>
            <Button variant="link" className="text-primary text-sm sm:text-base" onClick={() => setActiveSection('news')}>
              Ver Todas <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <ScrollArea className="h-[400px] sm:h-[500px] rounded-md border border-border p-1">
            <div className="space-y-4 p-3">
              {newsItems && newsItems.length > 0 ? newsItems.map((news, index) => (
                <motion.div
                  key={news.id || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  className="bg-card rounded-xl p-4 sm:p-6 shadow-lg border border-border card-hover cursor-pointer flex flex-col sm:flex-row gap-3 sm:gap-4"
                  onClick={() => handleNewsClick(news)}
                >
                  <ImageWithFallback 
                     src={news.image_url} 
                     alt={news.title}
                     className="w-full sm:w-24 h-32 sm:h-24 object-cover rounded-md flex-shrink-0"
                     fallbackIcon={ImageIcon}
                  />
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-1">
                      <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-0.5 rounded">
                        {news.category}
                      </span>
                      <span className="text-muted-foreground text-xs">{formatDate(news.created_at)}</span>
                    </div>
                    <h3 className="font-semibold text-base sm:text-lg mb-1 text-foreground line-clamp-1 sm:line-clamp-2">{news.title}</h3>
                    <p className="text-muted-foreground text-xs sm:text-sm line-clamp-2">{news.content}</p>
                    <div className="flex items-center mt-2 sm:mt-3 text-primary hover:text-primary/80 transition-colors">
                      <span className="text-xs sm:text-sm font-medium">Ler mais</span>
                      <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1" />
                    </div>
                  </div>
                </motion.div>
              )) : <p className="text-muted-foreground text-center py-4">Nenhuma notícia publicada ainda.</p>}
            </div>
          </ScrollArea>
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-foreground">Próximos Eventos</h2>
          <div className="bg-card rounded-xl p-4 sm:p-6 shadow-lg border border-border">
            <ScrollArea className="h-[400px] sm:h-[500px] rounded-md">
                <div className="space-y-3 sm:space-y-4 pr-3">
                {allEventsSorted && allEventsSorted.length > 0 ? (
                allEventsSorted.map((event, index) => {
                    const status = getEventStatus(event);
                    return (
                    <motion.div
                        key={event.id || index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.3 }}
                        className="flex items-start space-x-3 sm:space-x-4 p-2 sm:p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                        onClick={() => setActiveSection('calendar')}
                    >
                        <div className={`${status.color === "text-green-500" ? "bg-green-500/20" : status.color === "text-yellow-500" ? "bg-yellow-500/20" : status.color === "text-red-500" ? "bg-red-500/20" : status.color === "text-purple-500" ? "bg-purple-500/20" : "bg-primary/20"} p-2 sm:p-3 rounded-lg text-center min-w-[50px] sm:min-w-[60px]`}>
                        <div className={`text-sm sm:text-base font-bold ${status.color}`}>{new Date(event.start_time).toLocaleDateString('pt-BR', { day: '2-digit', timeZone: SAO_PAULO_TIMEZONE })}</div>
                        <div className={`text-xs uppercase ${status.color}`}>{new Date(event.start_time).toLocaleDateString('pt-BR', { month: 'short', timeZone: SAO_PAULO_TIMEZONE }).replace('.', '')}</div>
                        </div>
                        <div className="flex-1">
                        <h4 className={`font-medium text-sm sm:text-base line-clamp-1 ${status.color === "text-green-500" ? "line-through text-muted-foreground" : "text-foreground"}`}>{event.title}</h4>
                        <p className="text-muted-foreground text-xs sm:text-sm flex items-center">
                            <Clock className={`w-3 h-3 sm:w-4 sm:h-4 mr-1 ${status.color === "text-green-500" ? "text-muted-foreground/70" : "text-primary/70" }`} />
                            {formatDate(event.start_time)}
                        </p>
                        {event.location && <p className="text-muted-foreground text-xs sm:text-sm flex items-center"><ExternalLink className={`w-3 h-3 sm:w-4 sm:h-4 mr-1 ${status.color === "text-green-500" ? "text-muted-foreground/70" : "text-muted-foreground/70"}`} /> {event.location}</p>}
                        <p className={`text-xs sm:text-sm font-medium flex items-center mt-1 ${status.color}`}>
                            <status.icon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> {status.text}
                        </p>
                        </div>
                    </motion.div>
                    );
                })
                ) : (
                <p className="text-muted-foreground text-center py-4">Nenhum evento agendado.</p>
                )}
            </div>
            </ScrollArea>
            <Button 
              onClick={() => setActiveSection('calendar')}
              className="w-full mt-4 sm:mt-6 text-xs sm:text-sm" 
              variant="outline"
              size="sm"
            >
              Ver Calendário Completo
            </Button>
          </div>
        </div>
      </div>

      {selectedNews && (
        <Dialog open={showNewsModal} onOpenChange={setShowNewsModal}>
          <DialogContent className="sm:max-w-2xl md:max-w-3xl lg:max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">{selectedNews.title}</DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                Publicado por {selectedNews.author_name || "Intranet"} em {formatDate(selectedNews.created_at)} na categoria {selectedNews.category}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-3 sm:mt-4 space-y-3 sm:space-y-4">
              {selectedNews.image_url && (
                <ImageWithFallback src={selectedNews.image_url} alt={selectedNews.title} className="w-full h-auto max-h-72 sm:max-h-96 object-contain rounded-lg shadow-md" fallbackIcon={ImageIcon} />
              )}
              <div className="prose prose-xs sm:prose-sm lg:prose-base max-w-none text-foreground whitespace-pre-wrap break-words">
                {selectedNews.content}
              </div>
            </div>
            <DialogFooter className="mt-4 sm:mt-6">
              <DialogClose asChild>
                <Button variant="outline" size="sm">Fechar</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default HomePage;
