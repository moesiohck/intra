
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle, Rocket, Users, ShieldCheck, MessageSquare, LayoutDashboard, Video, BrainCircuit, Award, Search, GitBranch, Lightbulb } from 'lucide-react';

const FeatureItem = ({ icon: Icon, title, description }) => (
  <li className="flex items-start space-x-4 py-3">
    <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
      <Icon className="w-5 h-5 text-primary" />
    </div>
    <div>
      <h4 className="font-semibold text-foreground">{title}</h4>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  </li>
);

const ReportPage = () => {
  const implementedFeatures = [
    { icon: Users, title: "Gestão Completa de Usuários e Autenticação", description: "Sistema seguro de login, registro com fluxo de aprovação, perfis de usuário editáveis e múltiplos níveis de acesso (Admin, Diretor, Gerente, RH, Colaborador)." },
    { icon: ShieldCheck, title: "Segurança e Permissões Granulares", description: "Controle de acesso robusto baseado em cargos (Roles), garantindo que cada usuário veja e faça apenas o permitido, com políticas de segurança a nível de banco de dados (RLS)." },
    { icon: MessageSquare, title: "Comunicação Interna Integrada", description: "Módulos de Notícias, Calendário de Eventos com convites e um sistema de Notificações em tempo real para manter todos informados." },
    { icon: LayoutDashboard, title: "Painel Administrativo Centralizado", description: "Uma área de gestão poderosa para aprovar usuários, gerenciar solicitações, moderar conteúdo e administrar chamados de suporte." },
    { icon: Video, title: "Plataforma de Treinamento 'Nice Evolução'", description: "Espaço para upload, gestão e visualização de vídeos de treinamento, com suporte a thumbnails, documentos e links externos." },
  ];

  const futureFeatures = [
    { icon: BrainCircuit, title: "Dashboard Analítico (Business Intelligence)", description: "Gráficos e métricas no Painel Admin para visualizar o engajamento dos usuários, os chamados mais comuns, e o uso geral da plataforma." },
    { icon: Award, title: "Gamificação e Reconhecimento", description: "Sistema de pontos, medalhas e um mural de reconhecimento para incentivar a participação e valorizar as contribuições dos colaboradores." },
    { icon: Lightbulb, title: "Banco de Ideias Colaborativo", description: "Uma seção onde qualquer colaborador pode postar sugestões de melhoria, e os outros podem votar e comentar nas ideias." },
    { icon: Search, title: "Busca Global Inteligente", description: "Implementar uma ferramenta de pesquisa unificada que encontre resultados em notícias, documentos, usuários e outros módulos da intranet." },
    { icon: GitBranch, title: "Integração com Ferramentas Externas", description: "Conectar a intranet com Microsoft Teams ou Slack para enviar notificações importantes diretamente nos canais de comunicação da equipe." },
  ];

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-10">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Relatório do Projeto: Intranet NicePlanet
        </h1>
        <p className="mt-3 max-w-2xl mx-auto text-lg text-muted-foreground sm:text-xl">
          Um resumo do progresso, funcionalidades e visão de futuro da nossa plataforma interna.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl font-bold">
              <CheckCircle className="w-7 h-7 mr-3 text-green-500" />
              Funcionalidades Implementadas
            </CardTitle>
            <CardDescription>
              O que já foi construído e está em pleno funcionamento na plataforma.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {implementedFeatures.map((feature, index) => (
                <FeatureItem key={index} {...feature} />
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center text-2xl font-bold">
              <Rocket className="w-7 h-7 mr-3 text-purple-500" />
              Próximos Passos e Sugestões
            </CardTitle>
            <CardDescription>
              Oportunidades e ideias para evoluir e enriquecer a intranet.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {futureFeatures.map((feature, index) => (
                <FeatureItem key={index} {...feature} />
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReportPage;
