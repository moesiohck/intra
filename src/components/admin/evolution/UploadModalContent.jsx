import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from "@/components/ui/progress";
import { Youtube, Film, FileText, Link as LinkIcon, Tag, CalendarDays, Users as UsersIcon, FileImage as ImageIcon, Upload } from 'lucide-react';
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

export const UploadModalContent = ({ 
    newVideoData, 
    handleInputChange, 
    handleFileChange, 
    thumbnailPreview, 
    isLoading, 
    uploadProgress
  }) => {

  const totalFilesToUpload = (newVideoData.thumbnailFile ? 1:0) + (newVideoData.documentFile ? 1:0);
  const totalUploadProgress = totalFilesToUpload > 0 
    ? ( (uploadProgress.thumbnail * (newVideoData.thumbnailFile ? 1:0)) + (uploadProgress.document * (newVideoData.documentFile ? 1:0)) ) / totalFilesToUpload
    : 0;

  return (
    <div className="grid gap-4 py-4">
        <div className="space-y-1.5">
            <Label htmlFor="upload-title" className="flex items-center"><Film className="w-4 h-4 mr-2 text-primary"/>Título*</Label>
            <Input id="upload-title" name="title" value={newVideoData.title} onChange={handleInputChange} disabled={isLoading} />
        </div>
        <div className="space-y-1.5">
            <Label htmlFor="upload-video_url" className="flex items-center"><Youtube className="w-4 h-4 mr-2 text-primary"/>Link do Vídeo (YouTube)*</Label>
            <Input id="upload-video_url" name="video_url" value={newVideoData.video_url} onChange={handleInputChange} placeholder="Ex: https://www.youtube.com/watch?v=VIDEO_ID" disabled={isLoading} />
        </div>
        <div className="space-y-1.5">
            <Label htmlFor="upload-thumbnailFile" className="flex items-center"><ImageIcon className="w-4 h-4 mr-2 text-primary"/>Thumbnail (PNG/JPG, opcional)</Label>
            <Input id="upload-thumbnailFile" name="thumbnailFile" type="file" accept="image/png, image/jpeg" onChange={(e) => handleFileChange(e, 'thumbnail')} disabled={isLoading} className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
        </div>
        {(thumbnailPreview || (newVideoData.video_url && getYouTubeVideoId(newVideoData.video_url) && !newVideoData.thumbnailFile)) && (
            <div className="space-y-1.5">
                <Label className="flex items-center"><ImageIcon className="w-4 h-4 mr-2 text-primary"/>Prévia da Thumbnail</Label>
                <ImageWithFallback 
                    src={thumbnailPreview || (newVideoData.thumbnailFile ? '' : getYouTubeThumbnailUrl(getYouTubeVideoId(newVideoData.video_url)))} 
                    alt="Prévia da Thumbnail" 
                    className="rounded-md border border-border max-h-40 object-contain w-full"
                    fallbackIcon={ImageIcon} 
                />
            </div>
        )}
        <div className="space-y-1.5">
            <Label htmlFor="upload-description" className="flex items-center"><FileText className="w-4 h-4 mr-2 text-primary"/>Descrição</Label>
            <Textarea id="upload-description" name="description" value={newVideoData.description} onChange={handleInputChange} disabled={isLoading} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
                <Label htmlFor="upload-event_date" className="flex items-center"><CalendarDays className="w-4 h-4 mr-2 text-primary"/>Data do Evento*</Label>
                <Input id="upload-event_date" name="event_date" type="date" value={newVideoData.event_date} onChange={handleInputChange} disabled={isLoading} />
            </div>
            <div className="space-y-1.5">
                <Label htmlFor="upload-category" className="flex items-center"><Tag className="w-4 h-4 mr-2 text-primary"/>Categoria</Label>
                <Input id="upload-category" name="category" value={newVideoData.category} onChange={handleInputChange} placeholder="Ex: Palestras" disabled={isLoading} />
            </div>
        </div>
        <div className="space-y-1.5">
            <Label htmlFor="upload-speakers" className="flex items-center"><UsersIcon className="w-4 h-4 mr-2 text-primary"/>Palestrantes (separados por vírgula)</Label>
            <Input id="upload-speakers" name="speakers" value={newVideoData.speakers} onChange={handleInputChange} placeholder="Ex: João Silva" disabled={isLoading} />
        </div>
        <div className="space-y-1.5">
            <Label htmlFor="upload-documentFile" className="flex items-center"><Upload className="w-4 h-4 mr-2 text-primary"/>Documento de Apoio (PDF)</Label>
            <Input id="upload-documentFile" name="documentFile" type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'document')} disabled={isLoading} className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
        </div>
        <div className="space-y-1.5">
            <Label htmlFor="upload-external_link" className="flex items-center"><LinkIcon className="w-4 h-4 mr-2 text-primary"/>Link Externo</Label>
            <Input id="upload-external_link" name="external_link" value={newVideoData.external_link} onChange={handleInputChange} placeholder="https://exemplo.com" disabled={isLoading} />
        </div>
        {isLoading && totalFilesToUpload > 0 && (
          <div className="mt-4 space-y-2">
            <Label>{totalUploadProgress < 100 ? `Fazendo upload... ${Math.round(totalUploadProgress)}%` : 'Processando...'}</Label>
            <Progress value={totalUploadProgress} className="w-full h-2" />
          </div>
        )}
    </div>
  );
};