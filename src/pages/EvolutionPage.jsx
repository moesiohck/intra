import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Youtube, Film, FileText, Link as LinkIcon, PlusCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import * as EvolutionService from '@/services/evolutionService'; 
import { ROLES } from '@/config/roles';
import EditEvolutionVideoModal from '@/components/admin/EditEvolutionVideoModal';
import { EvolutionCard } from '@/components/evolution/EvolutionCard';
import { UploadEvolutionVideoModal } from '@/components/evolution/UploadEvolutionVideoModal';

const getYouTubeVideoId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const EvolutionPage = ({ currentUser, supabaseClient, fetchAllCurrentUserDataWrapper, evolutionVideos: videosFromAppProps, handleNotImplemented, loading: pageLoadingProp, setLoading: setPageLoadingProp }) => {
  const [videos, setVideos] = useState(videosFromAppProps || []);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  
  const { toast } = useToast();
  const canManageVideos = currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.GERENTE;

  const fetchVideosCallback = useCallback(async () => {
    if (!supabaseClient) return;
    setLocalLoading(true);
    const { data, error } = await EvolutionService.fetchEvolutionVideos(supabaseClient);
    setLocalLoading(false);
    if (error) {
      toast({ title: "Erro ao buscar vídeos", description: error.message, variant: "destructive" });
      setVideos([]);
    } else {
      setVideos(data || []);
    }
  }, [supabaseClient, toast]);

  useEffect(() => {
    if (videosFromAppProps && videosFromAppProps.length > 0) {
      setVideos(videosFromAppProps);
    } else {
       fetchVideosCallback();
    }
  }, [videosFromAppProps, fetchVideosCallback]);
  
  const handleUploadVideoSubmit = async (videoData, progressCallback) => {
    if (!supabaseClient || !currentUser) return { success: false };
    return await EvolutionService.uploadEvolutionVideo(supabaseClient, videoData, currentUser.id, toast, progressCallback);
  };
  
  const handleSelectVideo = (video) => {
    setSelectedVideo(video);
    setShowVideoModal(true);
  };

  const handleEditVideo = (video) => {
    setEditingVideo(video);
    setShowEditModal(true);
  };

  const handleSaveEditedVideo = async (videoIdToUpdate, updatedDataFromModal, progressCallback) => {
    setLocalLoading(true);
    const result = await EvolutionService.updateEvolutionVideo(supabaseClient, videoIdToUpdate, updatedDataFromModal, currentUser.id, toast, progressCallback);
    setLocalLoading(false);
    if(result && result.success) {
      toast({ title: "Vídeo Atualizado!", description: `"${updatedDataFromModal.title}" atualizado.`, variant: "success" });
      setShowEditModal(false);
      setEditingVideo(null);
      if (fetchAllCurrentUserDataWrapper) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
      else await fetchVideosCallback();
    }
    return result;
  };

  const handleDeleteVideo = async (videoIdToDelete) => {
    setLocalLoading(true);
    const result = await EvolutionService.deleteEvolutionVideo(supabaseClient, videoIdToDelete, toast);
    setLocalLoading(false);
    if (result && result.success) {
        toast({ title: "Vídeo Excluído!", description: "O vídeo foi removido.", variant: "success" });
        if (fetchAllCurrentUserDataWrapper) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
        else await fetchVideosCallback();
    }
    return result;
  };
  
  const isLoading = pageLoadingProp || localLoading;

  return (
    <div className="space-y-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-center gap-4"
      >
        <h1 className="text-3xl font-bold text-foreground">Nice Evolução</h1>
        {canManageVideos && (
          <Button onClick={() => { setShowUploadModal(true);}} className="w-full sm:w-auto" disabled={isLoading}>
            <PlusCircle className="w-5 h-5 mr-2" /> Adicionar Vídeo
          </Button>
        )}
      </motion.div>

      {isLoading && videos.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground">Carregando vídeos...</div>
      ) : videos.length === 0 ? (
        <div className="text-center py-10">
          <Film className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Nenhum vídeo encontrado.</p>
          {canManageVideos && <p className="text-sm text-muted-foreground mt-2">Clique em "Adicionar Vídeo" para começar.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {videos.map(video => (
            <EvolutionCard 
                key={video.id} 
                video={video} 
                onSelectVideo={handleSelectVideo} 
                onEdit={handleEditVideo}
                onDelete={handleDeleteVideo}
                canManage={canManageVideos}
                loading={isLoading}
            />
          ))}
        </div>
      )}

      <UploadEvolutionVideoModal
        showModal={showUploadModal}
        setShowModal={setShowUploadModal}
        onSubmit={handleUploadVideoSubmit}
        currentUser={currentUser}
        supabaseClient={supabaseClient}
        toast={toast}
        loadingParent={isLoading}
        fetchAllCurrentUserDataWrapper={fetchAllCurrentUserDataWrapper || fetchVideosCallback}
      />

       {editingVideo && (
        <EditEvolutionVideoModal
          showModal={showEditModal}
          setShowModal={setShowEditModal}
          editingVideo={editingVideo}
          onSave={handleSaveEditedVideo}
          loading={isLoading}
          toastFn={toast}
        />
      )}

      {selectedVideo && (
        <Dialog open={showVideoModal} onOpenChange={setShowVideoModal}>
            <DialogContent className="sm:max-w-2xl md:max-w-3xl lg:max-w-4xl xl:max-w-5xl max-h-[90vh] flex flex-col">
            <DialogHeader>
                <DialogTitle className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">{selectedVideo.title}</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                Evento em: {selectedVideo.event_date ? new Date(selectedVideo.event_date).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' }) : "Data não informada"} | Categoria: {selectedVideo.category}
                </DialogDescription>
            </DialogHeader>
            <div className="aspect-video bg-black rounded-lg overflow-hidden mt-2">
                {getYouTubeVideoId(selectedVideo.video_url) ? (
                    <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${getYouTubeVideoId(selectedVideo.video_url)}?autoplay=1&rel=0`}
                        title={selectedVideo.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                    ></iframe>
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-destructive-foreground bg-destructive">
                        Link do YouTube inválido ou não fornecido.
                    </div>
                )}
            </div>
            <div className="mt-4 space-y-3 overflow-y-auto px-1 pb-1">
                {selectedVideo.description && <p className="text-sm text-foreground whitespace-pre-wrap">{selectedVideo.description}</p>}
                {selectedVideo.speakers && selectedVideo.speakers.length > 0 && (
                <div className="text-sm">
                    <strong className="text-foreground">Palestrantes/Envolvidos:</strong> <span className="text-muted-foreground">{selectedVideo.speakers.join(', ')}</span>
                </div>
                )}
                <div className="flex flex-wrap gap-3 mt-3">
                    {selectedVideo.document_url && (
                        <Button asChild variant="outline" size="sm">
                            <a href={selectedVideo.document_url} target="_blank" rel="noopener noreferrer">
                                <FileText className="w-4 h-4 mr-2"/> Ver Documento
                            </a>
                        </Button>
                    )}
                    {selectedVideo.external_link && (
                        <Button asChild variant="outline" size="sm">
                            <a href={selectedVideo.external_link} target="_blank" rel="noopener noreferrer">
                                <LinkIcon className="w-4 h-4 mr-2"/> Link Externo
                            </a>
                        </Button>
                    )}
                </div>
            </div>
            <DialogFooter className="mt-auto pt-4">
                <DialogClose asChild><Button variant="outline" size="sm">Fechar</Button></DialogClose>
            </DialogFooter>
            </DialogContent>
        </Dialog>
      )}

    </div>
  );
};

export default EvolutionPage;