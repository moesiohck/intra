import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Youtube, FileText, Tag, Edit2, Trash2, Film } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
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

export const EvolutionCard = ({ video, onSelectVideo, onEdit, onDelete, canManage, loading }) => {
  const videoId = getYouTubeVideoId(video.video_url);
  const thumbnailUrl = video.thumbnail_url || getYouTubeThumbnailUrl(videoId); 

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl shadow-lg border border-border overflow-hidden card-hover group flex flex-col"
    >
      <div 
        className="relative aspect-video bg-muted-foreground overflow-hidden cursor-pointer"
        onClick={() => onSelectVideo(video)}
      >
        <ImageWithFallback
            src={thumbnailUrl} 
            alt={video.title} 
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
            fallbackIcon={Film}
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Youtube className="w-12 h-12 text-white" />
        </div>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 
          className="font-semibold text-lg text-foreground truncate mb-1 group-hover:text-primary transition-colors cursor-pointer"
          onClick={() => onSelectVideo(video)}
          title={video.title}
        >
            {video.title}
        </h3>
        <p className="text-xs text-muted-foreground mb-1">
          {video.event_date ? new Date(video.event_date).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Data não informada'}
        </p>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-2 flex-grow">{video.description || "Sem descrição disponível."}</p>
        <div className="flex items-center text-xs text-muted-foreground mb-3">
          <Tag className="w-3 h-3 mr-1" /> {video.category}
        </div>
         {video.document_url && (
          <div className="mb-3">
            <a href={video.document_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center">
              <FileText className="w-3 h-3 mr-1"/> Ver Documento
            </a>
          </div>
        )}
        {canManage && (
            <div className="mt-auto pt-2 border-t border-border/50 flex justify-end space-x-2">
                <Button variant="ghost" size="icon" onClick={() => onEdit(video)} disabled={loading} className="h-8 w-8">
                    <Edit2 className="w-4 h-4 text-blue-500" />
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={loading} className="h-8 w-8">
                            <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tem certeza que deseja excluir o vídeo "{video.title}"? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onDelete(video.id)} disabled={loading} className="bg-destructive hover:bg-destructive/90">
                            {loading ? 'Excluindo...' : 'Excluir'}
                        </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        )}
      </div>
    </motion.div>
  );
};