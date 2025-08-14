import React from 'react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Edit2, Trash2, CalendarDays, FileText, Briefcase } from 'lucide-react';

const UserRequestsTab = ({ 
  userRequests, 
  canManageAllRequests, 
  handleEditRequest, 
  handleDeleteRequest, 
  onUpdateRequestStatus, 
  loading 
}) => {

  const getRequestTypeIcon = (type) => {
    switch (type) {
      case 'Férias': return <CalendarDays className="h-5 w-5 text-blue-500" />;
      case 'Atestado Médico': return <FileText className="h-5 w-5 text-red-500" />;
      case 'Licença': return <Briefcase className="h-5 w-5 text-purple-500" />;
      default: return <FileText className="h-5 w-5 text-gray-500" />;
    }
  };

  if (userRequests.length === 0) {
    return <p className="text-muted-foreground">Não há solicitações de usuários.</p>;
  }

  return (
    <div className="bg-card rounded-xl shadow-lg border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-secondary">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Colaborador</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Tipo</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Data Solic.</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Período</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border">
            {userRequests.map((request) => (
              <tr key={request.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{request.user_name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground flex items-center gap-2">
                  {getRequestTypeIcon(request.type)} {request.type}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{new Date(request.request_date).toLocaleDateString('pt-BR')}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                  {request.start_date && request.end_date ? `${new Date(request.start_date).toLocaleDateString('pt-BR')} - ${new Date(request.end_date).toLocaleDateString('pt-BR')}` : 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      request.status === 'Aprovada' ? 'bg-green-100 dark:bg-green-700 text-green-800 dark:text-green-100' :
                      request.status === 'Rejeitada' ? 'bg-red-100 dark:bg-red-700 text-red-800 dark:text-red-100' :
                      request.status === 'Em Análise' ? 'bg-blue-100 dark:bg-blue-700 text-blue-800 dark:text-blue-100' :
                      'bg-yellow-100 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-100' 
                  }`}>
                    {request.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-1">
                  {canManageAllRequests ? (
                    <>
                      <Button variant="ghost" size="icon" onClick={() => handleEditRequest(request)} className="text-blue-600 hover:text-blue-700" disabled={loading}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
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
                              Tem certeza que deseja excluir esta solicitação de {request.user_name} ({request.type})? Esta ação não pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteRequest(request.id)} disabled={loading} className="bg-destructive hover:bg-destructive/90">
                              {loading ? 'Excluindo...' : 'Excluir'}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  ) : (request.status === 'Pendente' && (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => onUpdateRequestStatus(request.id, 'Aprovada')} className="text-green-600 hover:text-green-700" disabled={loading}>
                        Aprovar
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => onUpdateRequestStatus(request.id, 'Rejeitada')} className="text-red-600 hover:text-red-700" disabled={loading}>
                        Rejeitar
                      </Button>
                    </>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserRequestsTab;