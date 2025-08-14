import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Mail, Calendar, TrendingUp, Users, FileText } from 'lucide-react';

import powerbiLogo from '@/assets/icons/powerbi.png';
import smgeodiretoLogo from '@/assets/icons/smgeodireto.png';
import clickupLogo from '@/assets/icons/clickup.png';
import emailLogo from '@/assets/icons/gmail.png';
import smgeoindiretoLogo from '@/assets/icons/smgeoindireto.png';
import smgeoLogo from '@/assets/icons/smgeoconsulta.png';
import sirflorLogo from '@/assets/icons/SIRFLOR.png';
import teamsLogo from '@/assets/icons/teams.png';
import shareLogo from '@/assets/icons/sharepoint.png';

const AppsPage = ({ handleNotImplemented }) => {
  const apps = [
    {
      name: "E-mail Corporativo",
      icon: emailLogo,
      description: "Gmail Web Access",
      color: "bg-blue-100",
      link: "https://mail.google.com/mail/u/0/#inbox",
    },
    {
      name: "ClickUp",
      icon: clickupLogo,
      description: "Gestão de Projetos",
      color: "bg-purple-100",
      link: "https://app.clickup.com/",
    },
    {
      name: "SMGEO Direto",
      icon: smgeodiretoLogo, // SVG como componente
      description: "Sistema de Gestão",
      color: "bg-teal-950",
      link: "#",
    },
  {
      name: "SMGEO Indireto",
      icon: smgeoindiretoLogo, // SVG como componente
      description: "Sistema de Gestão",
      color: "bg-teal-950",
      link: "#",
    },
      {
      name: "SMGEO Consulta",
      icon: smgeoLogo, // SVG como componente
      description: "Sistema de Gestão",
      color: "bg-teal-950",
      link: "https://consulta.smgeo.com.br/",
    },
        {
      name: "Sirflor",
      icon: sirflorLogo, // SVG como componente
      description: "Sistema de Gestão",
      color: "bg-emerald-950",
      link: "https://sirflor.com.br/",
    },
    {
      name: "Teams",
      icon: teamsLogo,
      description: "Comunicação e Colaboração",
      color: "bg-indigo-100",
      link: "https://teams.microsoft.com/",
    },
    {
      name: "SharePoint",
      icon: shareLogo,
      description: "Documentos e Sites de Equipe",
      color: "bg-teal-500",
      link: "https://office.com/sharepoint",
    },
    {
      name: "Power BI",
      icon: powerbiLogo, // PNG como imagem
      description: "Análise de Dados e Relatórios",
      color: "bg-yellow-500",
      link: "https://app.powerbi.com/",
    },
  ];

  const openExternalLink = (url) => {
    if (url === "#") {
      handleNotImplemented();
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="space-y-8">
      <motion.h1
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-3xl font-bold text-foreground"
      >
        Aplicativos e Ferramentas
      </motion.h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {apps.map((app, index) => {
          const Icon = app.icon;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              className="bg-card text-card-foreground rounded-xl p-6 shadow-lg border border-border card-hover h-full flex flex-col"
            >
              <div className="flex-grow">
                <div
                  className={`${app.color} w-16 h-16 rounded-xl flex items-center justify-center mb-4`}
                >
                  {typeof Icon === 'string' ? (
                    <img src={Icon} alt={app.name} className="w-12 h-12 object-contain" />
                  ) : (
                    <Icon className="w-12 h-12 text-white" />
                  )}
                </div>

                <h3 className="font-semibold text-xl mb-2 text-foreground">{app.name}</h3>
                <p className="text-muted-foreground text-sm mb-4">{app.description}</p>
              </div>

              <Button onClick={() => openExternalLink(app.link)} className="w-full mt-auto">
                Abrir Aplicativo
              </Button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AppsPage;
