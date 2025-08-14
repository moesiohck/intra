import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Film, PlusCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import EditEvolutionVideoModal from './EditEvolutionVideoModal'; 
import * as EvolutionService from '@/services/evolutionService';
import { EvolutionVideoRow } from "./evolution/EvolutionVideoRow";
import { UploadModalContent } from "./evolution/UploadModalContent";

const getYouTubeVideoId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const getYouTubeThumbnailUrl = (videoId) => {
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};

const ManageEvolutionVideos = ({ 
  allVideosFromProps, 
  onUploadVideo: onUploadVideoProp, 
  onUpdateVideo: onUpdateVideoProp, 
  onDeleteVideo: onDeleteVideoProp, 
  loading: parentLoading, 
  toastFn,
  currentUser,
  supabaseClient,
  fetchAllCurrentUserDataWrapper,
}) => {
  const [videos, setVideos] = useState(allVideosFromProps || []);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const initialUploadState = {
    title: '', description: '', event_date: '', speakers: '', 
    category: 'Palestras', video_url: '', thumbnail_url: '', 
    documentFile: null, thumbnailFile: null, external_link: ''
  };
  const [newVideoData, setNewVideoData] = useState(initialUploadState);
  const [uploadProgress, setUploadProgress] = useState({ thumbnail: 0, document: 0 });
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [isUploading, setIsUploading] = useState(false); 
  const [localLoading, setLocalLoading] = useState(false); 

  const fetchVideosIfEmpty = useCallback(async () => {
    if ((!allVideosFromProps || allVideosFromProps.length === 0) && supabaseClient) {
      setLocalLoading(true);
      const { data, error } = await EvolutionService.fetchEvolutionVideos(supabaseClient);
      setLocalLoading(false);
      if (error) {
        toastFn({ title: "Erro ao buscar vídeos", description: error.message, variant: "destructive" });
        setVideos([]);
      } else {
        setVideos(data || []);
      }
    }
  }, [allVideosFromProps, supabaseClient, toastFn]);
  
  useEffect(() => {
    if (allVideosFromProps && allVideosFromProps.length > 0) {
      setVideos(allVideosFromProps);
    } else {
      fetchVideosIfEmpty();
    }
  }, [allVideosFromProps, fetchVideosIfEmpty]);


  const handleProgressCallback = (progress, type, error) => {
    if (error) {
      setUploadProgress(prev => ({ ...prev, [type]: 0 }));
      return;
    }
    if (progress !== null && typeof progress.loaded === 'number' && typeof progress.total === 'number') {
      setUploadProgress(prev => ({ ...prev, [type]: Math.round((progress.loaded / progress.total) * 100) }));
    } else if (progress === null && !error) {
      setUploadProgress(prev => ({ ...prev, [type]: 100 }));
    }
  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewVideoData(prev => ({ ...prev, [name]: value }));
    if (name === 'video_url') {
      const videoId = getYouTubeVideoId(value);
      if (videoId && !newVideoData.thumbnailFile) {
        const ytThumb = getYouTubeThumbnailUrl(videoId);
        setNewVideoData(prev => ({ ...prev, thumbnail_url: ytThumb }));
        setThumbnailPreview(ytThumb);
      } else if (!newVideoData.thumbnailFile) {
        setNewVideoData(prev => ({ ...prev, thumbnail_url: '' }));
        setThumbnailPreview('');
      }
    }
  };

  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (fileType === 'document') {
      if (file && file.type === 'application/pdf') {
          setNewVideoData(prev => ({ ...prev, documentFile: file }));
      } else if (file) {
          toastFn({ title: "Arquivo Inválido", description: "Apenas arquivos PDF são permitidos para o documento de apoio.", variant: "warning"});
          e.target.value = null; 
          setNewVideoData(prev => ({ ...prev, documentFile: null }));
      } else {
          setNewVideoData(prev => ({ ...prev, documentFile: null }));
      }
    } else if (fileType === 'thumbnail') {
      if (file && file.type.startsWith('image/')) {
        setNewVideoData(prev => ({ ...prev, thumbnailFile: file, thumbnail_url: '' })); 
        const reader = new FileReader();
        reader.onloadend = () => setThumbnailPreview(reader.result);
        reader.readAsDataURL(file);
      } else if (file) {
        toastFn({ title: "Arquivo Inválido", description: "Apenas PNG/JPG são permitidos para thumbnail.", variant: "warning"});
        e.target.value = null;
        setNewVideoData(prev => ({ ...prev, thumbnailFile: null }));
        const videoId = getYouTubeVideoId(newVideoData.video_url);
        setThumbnailPreview(videoId ? getYouTubeThumbnailUrl(videoId) : '');
      } else { 
        setNewVideoData(prev => ({ ...prev, thumbnailFile: null }));
        const videoId = getYouTubeVideoId(newVideoData.video_url);
        setThumbnailPreview(videoId ? getYouTubeThumbnailUrl(videoId) : '');
      }
    }
  };

  const resetUploadForm = () => {
    setNewVideoData(initialUploadState);
    setThumbnailPreview('');
    setUploadProgress({ thumbnail: 0, document: 0 });
    const thumbInput = document.getElementById('upload-thumbnailFile');
    if (thumbInput) thumbInput.value = null;
    const docInput = document.getElementById('upload-documentFile');
    if (docInput) docInput.value = null;
  }

  const handleSubmitUpload = async () => {
    if (!newVideoData.title || !newVideoData.event_date || !newVideoData.video_url) {
      toastFn({ title: "Campos Obrigatórios", description: "Título, data do evento e link do vídeo do YouTube são obrigatórios.", variant: "warning" });
      return;
    }
    const videoId = getYouTubeVideoId(newVideoData.video_url);
    if (!videoId) {
      toastFn({ title: "Link Inválido", description: "Por favor, insira um link válido do YouTube.", variant: "warning" });
      return;
    }

    setIsUploading(true);
    setUploadProgress({ thumbnail: 0, document: 0 });
    
    const result = await onUploadVideoProp(newVideoData, handleProgressCallback);
    
    setIsUploading(false);
    if (result && result.success) {
      setShowUploadModal(false);
      resetUploadForm();
    }
  };

  const handleEditVideo = (video) => {
    setEditingVideo(video);
    setShowEditModal(true);
  };

  const handleSaveEditedVideo = async (videoIdToUpdate, updatedDataFromModal, progressCallbackForEdit) => {
    setLocalLoading(true);
    const result = await onUpdateVideoProp(videoIdToUpdate, updatedDataFromModal, progressCallbackForEdit);
    setLocalLoading(false);
    if(result && result.success) {
      setShowEditModal(false);
      setEditingVideo(null);
    }
    return result;
  };

  const handleDeleteVideo = async (videoId) => {
    setLocalLoading(true);
    const result = await onDeleteVideoProp(videoId);
    setLocalLoading(false);
    return result;
  };
  
  const isLoading = parentLoading || isUploading || localLoading;

  return (
    <div className="bg-card rounded-xl shadow-lg border border-border p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-3">
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <Film className="w-5 h-5 mr-2 text-primary" />
          Gerenciar Vídeos "Nice Evolução"
        </h3>
        <Button size="sm" onClick={() => { resetUploadForm(); setShowUploadModal(true);}} disabled={isLoading}>
          <PlusCircle className="w-4 h-4 mr-2" /> Adicionar Vídeo
        </Button>
      </div>

      {videos.length === 0 && !isLoading ? (
        <p className="text-muted-foreground text-sm text-center py-4">Nenhum vídeo cadastrado.</p>
      ) : isLoading && videos.length === 0 ? (
        <p className="text-muted-foreground text-sm text-center py-4">Carregando vídeos...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead className="bg-secondary/50">
              <tr>
                <th className="p-2 text-left font-medium text-muted-foreground">Prévia</th>
                <th className="p-2 text-left font-medium text-muted-foreground">Título</th>
                <th className="p-2 text-left font-medium text-muted-foreground">Data Evento</th>
                <th className="p-2 text-left font-medium text-muted-foreground">Descrição</th>
                <th className="p-2 text-left font-medium text-muted-foreground">Palestrantes</th>
                <th className="p-2 text-left font-medium text-muted-foreground">Doc.</th>
                <th className="p-2 text-right font-medium text-muted-foreground">Ações</th>
              </tr>
            </thead>
            <tbody>
              {videos.map(video => (
                <EvolutionVideoRow 
                  key={video.id} 
                  video={video} 
                  onEdit={handleEditVideo} 
                  onDelete={handleDeleteVideo} 
                  loading={isLoading}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={showUploadModal} onOpenChange={(isOpen) => { if (!isLoading) { if(!isOpen) resetUploadForm(); setShowUploadModal(isOpen);}}}>
        <DialogContent className="w-[90vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Adicionar Novo Vídeo</DialogTitle>
            <DialogDescription>Preencha os detalhes da palestra ou gravação.</DialogDescription>
          </DialogHeader>
            <UploadModalContent 
                newVideoData={newVideoData}
                setNewVideoData={setNewVideoData}
                handleInputChange={handleInputChange}
                handleFileChange={handleFileChange}
                thumbnailPreview={thumbnailPreview}
                isLoading={isLoading}
                uploadProgress={uploadProgress}
                toastFn={toastFn}
            />
          <DialogFooter>
            <DialogClose asChild><Button variant="outline" onClick={() => {resetUploadForm(); setShowUploadModal(false);}} disabled={isLoading}>Cancelar</Button></DialogClose>
            <Button onClick={handleSubmitUpload} disabled={isLoading}>
              {isLoading && isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Salvando...</> : 'Salvar Vídeo'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {editingVideo && (
        <EditEvolutionVideoModal
          showModal={showEditModal}
          setShowModal={setShowEditModal}
          editingVideo={editingVideo}
          onSave={handleSaveEditedVideo}
          loading={isLoading}
          toastFn={toastFn}
        />
      )}
    </div>
  );
};

export default ManageEvolutionVideos;