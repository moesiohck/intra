import React from 'react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { MessageSquare, Trash2 } from 'lucide-react';

const SupportTicketsTab = ({ 
  supportTickets, 
  priorityMapFromDb, 
  handleEditTicket, 
  handleDeleteTicketConfirm, 
  isAdminUser, 
  loading 
}) => {

  const getTicketPriorityColor = (priorityText) => {
    switch(priorityText) {
      case 'Urgente': return 'text-red-500 font-bold';
      case 'Alta': return 'text-orange-500 font-semibold';
      case 'Média': return 'text-yellow-500';
      case 'Baixa': return 'text-green-500';
      default: return 'text-muted-foreground';
    }
  };

  if (supportTickets.length === 0) {
    return <p className="text-muted-foreground">Nenhum chamado de suporte aberto.</p>;
  }

  return (
    <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-secondary">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Solicitante</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Assunto</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Prioridade</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Criado em</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border">
            {supportTickets.map((ticket) => {
              const priorityText = priorityMapFromDb[ticket.priority] || 'Desconhecida';
              return (
                <tr key={ticket.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{ticket.user_name || ticket.user_email}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate" title={ticket.subject}>{ticket.subject}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        ticket.status === 'Resolvido' || ticket.status === 'Fechado' ? 'bg-green-100 dark:bg-green-700 text-green-800 dark:text-green-100' :
                        ticket.status === 'Em Andamento' ? 'bg-blue-100 dark:bg-blue-700 text-blue-800 dark:text-blue-100' :
                        ticket.status === 'Aguardando Informações' ? 'bg-purple-100 dark:bg-purple-700 text-purple-800 dark:text-purple-100' :
                        'bg-yellow-100 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-100' 
                    }`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm ${getTicketPriorityColor(priorityText)}`}>{priorityText}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{new Date(ticket.created_at).toLocaleDateString('pt-BR')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex items-center space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEditTicket(ticket)} className="text-blue-600 hover:text-blue-700" disabled={loading}>
                      <MessageSquare className="h-4 w-4" />
                    </Button>
                    {isAdminUser && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700" disabled={loading}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja excluir o chamado "{ticket.subject}"? Esta ação não pode ser desfeita permanentemente (soft delete).
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteTicketConfirm(ticket.id)} disabled={loading} className="bg-destructive hover:bg-destructive/90">
                              {loading ? 'Excluindo...' : 'Excluir'}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SupportTicketsTab;