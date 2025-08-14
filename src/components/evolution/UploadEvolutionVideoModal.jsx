import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Youtube, Film, FileText, Link as LinkIcon, Tag, CalendarDays, Users as UsersIcon, Loader2, FileImage as ImageIcon, Upload } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Progress } from "@/components/ui/progress";
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';

const getYouTubeVideoId = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const getYouTubeThumbnailUrl = (videoId, quality = 'hqdefault') => {
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
};

export const UploadEvolutionVideoModal = ({
  showModal, setShowModal, onSubmit, currentUser, supabaseClient, toast, loadingParent,
  fetchAllCurrentUserDataWrapper
}) => {
  const initialFormState = {
    title: '', description: '', event_date: '', speakers: '', 
    category: 'Palestras', video_url: '', thumbnail_url: '', 
    documentFile: null, thumbnailFile: null, external_link: ''
  };
  const [newVideoData, setNewVideoData] = useState(initialFormState);
  const [uploadProgress, setUploadProgress] = useState({ thumbnail: 0, document: 0 });
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [localLoading, setLocalLoading] = useState(false);

  const handleProgress = (progress, type, error) => {
    if (error) {
      setUploadProgress(prev => ({ ...prev, [type]: 0 })); 
      return;
    }
    if (progress && typeof progress.loaded === 'number' && typeof progress.total === 'number') {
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
            toast({ title: "Arquivo Inválido", description: "Apenas arquivos PDF são permitidos para o documento de apoio.", variant: "warning"});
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
            toast({ title: "Arquivo Inválido", description: "Apenas PNG/JPG são permitidos para thumbnail.", variant: "warning"});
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
    setNewVideoData(initialFormState);
    setThumbnailPreview('');
    setUploadProgress({ thumbnail: 0, document: 0 });
    const thumbInput = document.getElementById('thumbnailFile');
    if (thumbInput) thumbInput.value = null;
    const docInput = document.getElementById('documentFile');
    if (docInput) docInput.value = null;
  }

  const handleSubmit = async () => {
    if (!newVideoData.title || !newVideoData.event_date || !newVideoData.video_url) {
      toast({ title: "Campos Obrigatórios", description: "Título, data do evento e link do vídeo do YouTube são obrigatórios.", variant: "warning" });
      return;
    }
    const videoId = getYouTubeVideoId(newVideoData.video_url);
    if (!videoId) {
        toast({ title: "Link Inválido", description: "Por favor, insira um link válido do YouTube.", variant: "warning" });
        return;
    }

    setLocalLoading(true);
    setUploadProgress({ thumbnail: 0, document: 0 });
    
    const dataToSubmit = { ...newVideoData };

    const result = await onSubmit(dataToSubmit, handleProgress);
    
    setLocalLoading(false);

    if (result && result.success) {
      toast({ title: "Vídeo Adicionado!", description: `"${newVideoData.title}" adicionado com sucesso.`, variant: "success" });
      setShowModal(false);
      resetUploadForm();
      if (fetchAllCurrentUserDataWrapper) await fetchAllCurrentUserDataWrapper(supabaseClient, currentUser);
    }
  };

  const isLoading = loadingParent || localLoading;
  const totalFilesToUpload = (newVideoData.thumbnailFile ? 1:0) + (newVideoData.documentFile ? 1:0);
  const totalUploadProgress = totalFilesToUpload > 0 
    ? ( (uploadProgress.thumbnail * (newVideoData.thumbnailFile ? 1:0)) + (uploadProgress.document * (newVideoData.documentFile ? 1:0)) ) / totalFilesToUpload
    : 0;

  return (
      <Dialog open={showModal} onOpenChange={(isOpen) => { if (!isLoading) { if(!isOpen) resetUploadForm(); setShowModal(isOpen);}}}>
        <DialogContent className="w-[95vw] max-w-md sm:max-w-lg md:max-w-xl max-h-[95vh] flex flex-col p-0">
          <DialogHeader className="p-4 pb-2 flex-shrink-0">
            <DialogTitle className="text-lg">Adicionar Novo Vídeo</DialogTitle>
            <DialogDescription className="text-sm">Preencha os detalhes da palestra.</DialogDescription>
          </DialogHeader>
          <div className="flex-grow overflow-y-auto px-4">
            <div className="grid gap-3 py-2">
              <div className="space-y-1">
                <Label htmlFor="title" className="text-sm flex items-center"><Film className="w-3 h-3 mr-1"/>Título*</Label>
                <Input id="title" name="title" value={newVideoData.title} onChange={handleInputChange} disabled={isLoading} className="text-sm" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="video_url" className="text-sm flex items-center"><Youtube className="w-3 h-3 mr-1"/>Link YouTube*</Label>
                <Input id="video_url" name="video_url" value={newVideoData.video_url} onChange={handleInputChange} placeholder="https://youtube.com/..." disabled={isLoading} className="text-sm" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="thumbnailFile" className="text-sm flex items-center"><ImageIcon className="w-3 h-3 mr-1"/>Thumbnail (PNG/JPG)</Label>
                <Input id="thumbnailFile" name="thumbnailFile" type="file" accept="image/png, image/jpeg" onChange={(e) => handleFileChange(e, 'thumbnail')} disabled={isLoading} className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-primary/10 file:text-primary"/>
              </div>
              {(thumbnailPreview || (newVideoData.video_url && getYouTubeVideoId(newVideoData.video_url) && !newVideoData.thumbnailFile)) && (
                  <div className="space-y-1">
                      <Label className="text-sm flex items-center"><ImageIcon className="w-3 h-3 mr-1"/>Prévia</Label>
                      <ImageWithFallback 
                          src={thumbnailPreview || (newVideoData.thumbnailFile ? '' : getYouTubeThumbnailUrl(getYouTubeVideoId(newVideoData.video_url)))} 
                          alt="Prévia da Thumbnail" 
                          className="rounded border border-border max-h-24 object-contain w-full"
                          fallbackIcon={ImageIcon} 
                      />
                  </div>
              )}
              <div className="space-y-1">
                <Label htmlFor="description" className="text-sm flex items-center"><FileText className="w-3 h-3 mr-1"/>Descrição</Label>
                <Textarea id="description" name="description" value={newVideoData.description} onChange={handleInputChange} disabled={isLoading} className="text-sm min-h-[60px]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                  <Label htmlFor="event_date" className="text-sm flex items-center"><CalendarDays className="w-3 h-3 mr-1"/>Data*</Label>
                  <Input id="event_date" name="event_date" type="date" value={newVideoData.event_date} onChange={handleInputChange} disabled={isLoading} className="text-sm" />
                  </div>
                  <div className="space-y-1">
                  <Label htmlFor="category" className="text-sm flex items-center"><Tag className="w-3 h-3 mr-1"/>Categoria</Label>
                  <Input id="category" name="category" value={newVideoData.category} onChange={handleInputChange} placeholder="Palestras" disabled={isLoading} className="text-sm" />
                  </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="speakers" className="text-sm flex items-center"><UsersIcon className="w-3 h-3 mr-1"/>Palestrantes</Label>
                <Input id="speakers" name="speakers" value={newVideoData.speakers} onChange={handleInputChange} placeholder="João Silva" disabled={isLoading} className="text-sm" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="documentFile" className="text-sm flex items-center"><Upload className="w-3 h-3 mr-1"/>Documento PDF</Label>
                <Input id="documentFile" name="documentFile" type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'document')} disabled={isLoading} className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-primary/10 file:text-primary"/>
              </div>
              <div className="space-y-1">
                <Label htmlFor="external_link" className="text-sm flex items-center"><LinkIcon className="w-3 h-3 mr-1"/>Link Externo</Label>
                <Input id="external_link" name="external_link" value={newVideoData.external_link} onChange={handleInputChange} placeholder="https://exemplo.com" disabled={isLoading} className="text-sm" />
              </div>
              {isLoading && totalFilesToUpload > 0 && (
                <div className="mt-2 space-y-1">
                  <Label className="text-sm">{totalUploadProgress < 100 ? `Upload... ${Math.round(totalUploadProgress)}%` : 'Processando...'}</Label>
                  <Progress value={totalUploadProgress} className="w-full h-1" />
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="p-4 pt-2 flex-shrink-0 border-t">
            <DialogClose asChild><Button variant="outline" onClick={() => {resetUploadForm(); setShowModal(false);}} disabled={isLoading} size="sm">Cancelar</Button></DialogClose>
            <Button onClick={handleSubmit} disabled={isLoading} size="sm">
              {isLoading ? <><Loader2 className="mr-1 h-3 w-3 animate-spin" /> Salvando...</> : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}