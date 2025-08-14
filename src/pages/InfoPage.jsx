import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Award, BookOpen, Users, ChevronRight } from 'lucide-react';

const InfoPage = ({ handleNotImplemented }) => {
  const sections = [
    { 
      title: "Políticas da Empresa", 
      icon: FileText, 
      color: "text-blue-600 dark:text-blue-400",
      items: ["Código de Conduta", "Política de Privacidade", "Regulamento Interno", "Política de Segurança da Informação"] 
    },
    { 
      title: "Compliance", 
      icon: Award, 
      color: "text-green-600 dark:text-green-400",
      items: ["Guia LGPD", "Normas ISO 9001", "Relatórios de Auditoria Interna", "Canal de Denúncias"] 
    },
    { 
      title: "Procedimentos Operacionais", 
      icon: BookOpen, 
      color: "text-purple-600 dark:text-purple-400",
      items: ["Manual do Colaborador", "Fluxos de Trabalho Padrão", "Protocolos de Segurança do Trabalho", "Guias de Processos Internos"] 
    },
    { 
      title: "Treinamentos e Desenvolvimento", 
      icon: Users, 
      color: "text-orange-600 dark:text-orange-400",
      items: ["Plataforma de Cursos Obrigatórios", "Calendário de Capacitações", "Programas de Certificação", "Recursos de Desenvolvimento de Carreira"] 
    }
  ];

  return (
    <div className="space-y-8">
      <motion.h1 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-3xl font-bold text-foreground"
      >
        Informativos
      </motion.h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            className="bg-card text-card-foreground rounded-xl p-6 shadow-lg border border-border"
          >
            <div className="flex items-center mb-6">
              <section.icon className={`w-8 h-8 ${section.color} mr-3`} />
              <h3 className={`font-semibold text-xl ${section.color}`}>{section.title}</h3>
            </div>
            <div className="space-y-3">
              {section.items.map((item, itemIndex) => (
                <div 
                  key={itemIndex}
                  className="flex items-center justify-between p-4 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                  onClick={handleNotImplemented}
                >
                  <span className="text-foreground">{item}</span>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default InfoPage;