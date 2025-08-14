import React from 'react';
import { Button } from '@/components/ui/button';
import { Film, Edit2, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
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

export const EvolutionVideoRow = ({ video, onEdit, onDelete, loading }) => {
  const videoId = getYouTubeVideoId(video.video_url);
  const thumbnailUrl = video.thumbnail_url || getYouTubeThumbnailUrl(videoId);

  return (
    <tr className="hover:bg-accent transition-colors">
      <td className="p-3 align-top">
        <ImageWithFallback 
            src={thumbnailUrl} 
            alt={video.title} 
            className="w-24 h-16 object-cover rounded-md border border-border" 
            fallbackIcon={Film}
        />
      </td>
      <td className="p-3 align-top">
        <p className="font-semibold text-foreground text-sm line-clamp-2" title={video.title}>{video.title}</p>
        <p className="text-xs text-muted-foreground">{video.category}</p>
      </td>
      <td className="p-3 align-top text-xs text-muted-foreground">
        {video.event_date ? new Date(video.event_date).toLocaleDateString('pt-BR') : 'N/A'}
      </td>
      <td className="p-3 align-top text-xs text-muted-foreground line-clamp-3" title={video.description}>
        {video.description || "Sem descrição"}
      </td>
      <td className="p-3 align-top text-xs text-muted-foreground">
        {video.speakers && video.speakers.length > 0 ? video.speakers.join(', ') : "N/A"}
      </td>
      <td className="p-3 align-top text-xs text-muted-foreground">
        {video.document_url ? <a href={video.document_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Ver PDF</a> : "Não"}
      </td>
      <td className="p-3 align-top space-x-1 text-right">
        <Button variant="ghost" size="icon" onClick={() => onEdit(video)} disabled={loading} className="h-8 w-8">
          <Edit2 className="w-4 h-4 text-blue-600" />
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
                Tem certeza que deseja excluir o vídeo "{video.title}"? Esta ação não pode ser desfeita. O vídeo no YouTube não será afetado.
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
      </td>
    </tr>
  );
};