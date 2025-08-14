import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Youtube, Film, FileText, Link as LinkIcon, Tag, CalendarDays, Users as UsersIcon, Loader2, FileImage as ImageIcon, Upload } from 'lucide-react';
import { Progress } from "@/components/ui/progress";
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';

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

const EditEvolutionVideoModal = ({ 
  showModal, 
  setShowModal, 
  editingVideo, 
  onSave, 
  loading: parentLoading,
  toastFn
}) => {
  const [editedData, setEditedData] = useState(null);
  const [newDocumentFile, setNewDocumentFile] = useState(null);
  const [newThumbnailFile, setNewThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [uploadProgress, setUploadProgress] = useState({ thumbnail: 0, document: 0 });
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (editingVideo) {
      setEditedData({
        ...editingVideo,
        event_date: editingVideo.event_date ? new Date(editingVideo.event_date).toISOString().split('T')[0] : '',
        speakers: Array.isArray(editingVideo.speakers) ? editingVideo.speakers.join(', ') : (editingVideo.speakers || ''),
      });
      setNewDocumentFile(null);
      setNewThumbnailFile(null);
      setThumbnailPreview(editingVideo.thumbnail_url || getYouTubeThumbnailUrl(getYouTubeVideoId(editingVideo.video_url)) || '');
      setUploadProgress({ thumbnail: 0, document: 0 });
      setIsUploading(false);
    } else {
      setEditedData(null); 
    }
  }, [editingVideo]);

  if (!editingVideo || !editedData) return null;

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
    setEditedData(prev => ({ ...prev, [name]: value }));

    if (name === 'video_url') {
      const videoId = getYouTubeVideoId(value);
      if (videoId && !newThumbnailFile) {
        const ytThumb = getYouTubeThumbnailUrl(videoId);
        setEditedData(prev => ({ ...prev, thumbnail_url: ytThumb }));
        setThumbnailPreview(ytThumb);
      } else if (!newThumbnailFile) {
        setEditedData(prev => ({ ...prev, thumbnail_url: editingVideo.thumbnail_url || '' }));
        setThumbnailPreview(editingVideo.thumbnail_url || '');
      }
    }
  };

  const handleFileChange = (e, fileType) => {
    const file = e.target.files[0];
    if (fileType === 'document') {
      if (file && file.type === 'application/pdf') {
        setNewDocumentFile(file);
      } else if (file) {
        toastFn({ title: "Arquivo Inválido", description: "Apenas arquivos PDF são permitidos para o documento de apoio.", variant: "warning"});
        e.target.value = null;
        setNewDocumentFile(null);
      } else {
        setNewDocumentFile(null);
      }
    } else if (fileType === 'thumbnail') {
      if (file && file.type.startsWith('image/')) {
        setNewThumbnailFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setThumbnailPreview(reader.result);
        reader.readAsDataURL(file);
        setEditedData(prev => ({ ...prev, thumbnail_url: '' }));
      } else if (file) {
        toastFn({ title: "Arquivo Inválido", description: "Apenas arquivos de imagem (PNG, JPG) são permitidos para a thumbnail.", variant: "warning"});
        e.target.value = null;
        setNewThumbnailFile(null);
        setThumbnailPreview(editedData.thumbnail_url || getYouTubeThumbnailUrl(getYouTubeVideoId(editedData.video_url)) || '');
      } else {
        setNewThumbnailFile(null);
        const videoId = getYouTubeVideoId(editedData.video_url);
        const currentThumb = editingVideo.thumbnail_url || (videoId ? getYouTubeThumbnailUrl(videoId) : '');
        setThumbnailPreview(currentThumb || '');
        setEditedData(prev => ({ ...prev, thumbnail_url: currentThumb || '' }));
      }
    }
  };

  const handleInternalSave = async () => {
    setIsUploading(true);
    setUploadProgress({ thumbnail: 0, document: 0 });
    
    const dataToSave = {
      ...editedData,
      documentFile: newDocumentFile, 
      thumbnailFile: newThumbnailFile,
    };
    
    const result = await onSave(editingVideo.id, dataToSave, handleProgress);
    
    setIsUploading(false);
    if(result && result.success) {
      setShowModal(false);
    }
  };

  const isLoading = parentLoading || isUploading;
  const totalFilesToUpload = (newThumbnailFile ? 1:0) + (newDocumentFile ? 1:0);
  const totalUploadProgress = totalFilesToUpload > 0 
    ? ( (uploadProgress.thumbnail * (newThumbnailFile ? 1:0)) + (uploadProgress.document * (newDocumentFile ? 1:0)) ) / totalFilesToUpload
    : 0;

  return (
    <Dialog open={showModal} onOpenChange={(isOpen) => { if (!isLoading) setShowModal(isOpen); }}>
      <DialogContent className="w-[95vw] max-w-md sm:max-w-lg md:max-w-xl max-h-[95vh] flex flex-col p-0">
        <DialogHeader className="p-4 pb-2 flex-shrink-0">
          <DialogTitle className="text-lg">Editar Vídeo</DialogTitle>
          <DialogDescription className="text-sm">Atualize os detalhes da palestra.</DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto px-4">
          <div className="grid gap-3 py-2">
           <div className="space-y-1">
              <Label htmlFor="edit-title" className="text-sm flex items-center"><Film className="w-3 h-3 mr-1"/>Título*</Label>
              <Input id="edit-title" name="title" value={editedData.title} onChange={handleInputChange} disabled={isLoading} className="text-sm" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-video_url" className="text-sm flex items-center"><Youtube className="w-3 h-3 mr-1"/>Link YouTube*</Label>
              <Input id="edit-video_url" name="video_url" value={editedData.video_url} onChange={handleInputChange} placeholder="https://youtube.com/..." disabled={isLoading} className="text-sm" />
            </div>

            <div className="space-y-1">
              <Label htmlFor="edit-thumbnailFile" className="text-sm flex items-center"><Upload className="w-3 h-3 mr-1"/>Nova Thumbnail</Label>
              <Input id="edit-thumbnailFile" name="thumbnailFile" type="file" accept="image/png, image/jpeg" onChange={(e) => handleFileChange(e, 'thumbnail')} disabled={isLoading} className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-primary/10 file:text-primary"/>
            </div>

             {(thumbnailPreview || (editedData.video_url && getYouTubeVideoId(editedData.video_url))) && (
                <div className="space-y-1">
                    <Label className="text-sm flex items-center"><ImageIcon className="w-3 h-3 mr-1"/>Prévia</Label>
                    <ImageWithFallback 
                        src={thumbnailPreview} 
                        alt="Prévia da Thumbnail" 
                        className="rounded border border-border max-h-24 object-contain w-full"
                        fallbackIcon={ImageIcon}
                    />
                </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="edit-description" className="text-sm flex items-center"><FileText className="w-3 h-3 mr-1"/>Descrição</Label>
              <Textarea id="edit-description" name="description" value={editedData.description || ''} onChange={handleInputChange} disabled={isLoading} className="text-sm min-h-[60px]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                <Label htmlFor="edit-event_date" className="text-sm flex items-center"><CalendarDays className="w-3 h-3 mr-1"/>Data*</Label>
                <Input id="edit-event_date" name="event_date" type="date" value={editedData.event_date} onChange={handleInputChange} disabled={isLoading} className="text-sm" />
                </div>
                <div className="space-y-1">
                <Label htmlFor="edit-category" className="text-sm flex items-center"><Tag className="w-3 h-3 mr-1"/>Categoria</Label>
                <Input id="edit-category" name="category" value={editedData.category || ''} onChange={handleInputChange} disabled={isLoading} className="text-sm" />
                </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-speakers" className="text-sm flex items-center"><UsersIcon className="w-3 h-3 mr-1"/>Palestrantes</Label>
              <Input id="edit-speakers" name="speakers" value={editedData.speakers || ''} onChange={handleInputChange} disabled={isLoading} className="text-sm" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-documentFile" className="text-sm flex items-center"><Upload className="w-3 h-3 mr-1"/>Novo Documento PDF</Label>
              <Input id="edit-documentFile" name="documentFile" type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'document')} disabled={isLoading} className="text-xs file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-primary/10 file:text-primary"/>
              {editedData.document_url && !newDocumentFile && <p className="text-xs text-muted-foreground">Atual: <a href={editedData.document_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Ver PDF</a></p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-external_link" className="text-sm flex items-center"><LinkIcon className="w-3 h-3 mr-1"/>Link Externo</Label>
              <Input id="edit-external_link" name="external_link" value={editedData.external_link || ''} onChange={handleInputChange} disabled={isLoading} className="text-sm" />
            </div>
             {isLoading && isUploading && totalFilesToUpload > 0 && (
              <div className="mt-2 space-y-1">
                <Label className="text-sm">{totalUploadProgress < 100 ? `Upload... ${Math.round(totalUploadProgress)}%` : 'Processando...'}</Label>
                <Progress value={totalUploadProgress} className="w-full h-1" />
              </div>
            )}
          </div>
        </div>
        <DialogFooter className="p-4 pt-2 flex-shrink-0 border-t">
          <DialogClose asChild><Button variant="outline" disabled={isLoading} size="sm">Cancelar</Button></DialogClose>
          <Button onClick={handleInternalSave} disabled={isLoading} size="sm">
            {isLoading ? <><Loader2 className="mr-1 h-3 w-3 animate-spin" /> Salvando...</> : 'Salvar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditEvolutionVideoModal;