import { uploadFileToSupabase } from '@/services/appDataService';

const EVOLUTION_DOCUMENTS_BUCKET = 'evolution-documents';
const EVOLUTION_THUMBNAILS_BUCKET = 'evolution-thumbnails';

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

export const fetchEvolutionVideos = async (supabase) => {
  const { data, error } = await supabase
    .from('evolution_videos')
    .select('*')
    .order('event_date', { ascending: false });
  
  if (error) {
    console.error("Error fetching evolution videos:", error);
  }
  return { data, error };
};

export const uploadEvolutionVideo = async (supabase, videoData, uploaderId, toast, onProgress) => {
  let documentUrl = null;
  let thumbnailUrl = null; 

  try {
    const videoId = getYouTubeVideoId(videoData.video_url);
    if (!videoId) {
      throw new Error('Link do YouTube inválido.');
    }
    
    if (videoData.thumbnailFile) {
      const thumbUploadResult = await uploadFileToSupabase(
        supabase, 
        videoData.thumbnailFile, 
        EVOLUTION_THUMBNAILS_BUCKET, 
        uploaderId, 
        toast, 
        (progress, type, error) => {
          if (onProgress) {
            onProgress(progress, 'thumbnail', error);
          }
        }
      );
      
      if (thumbUploadResult.success && thumbUploadResult.url) {
        thumbnailUrl = thumbUploadResult.url;
      } else {
        const errorMsg = thumbUploadResult.error?.message || 'Erro desconhecido';
        toast({ title: "Aviso", description: `Falha no upload da thumbnail: ${errorMsg}. Usando a do YouTube.`, variant: "default" });
        thumbnailUrl = getYouTubeThumbnailUrl(videoId);
      }
    } else {
      thumbnailUrl = getYouTubeThumbnailUrl(videoId);
    }
    
    if (videoData.documentFile) {
      const docUploadResult = await uploadFileToSupabase(
        supabase, 
        videoData.documentFile, 
        EVOLUTION_DOCUMENTS_BUCKET, 
        uploaderId, 
        toast, 
        (progress, type, error) => {
          if (onProgress) {
            onProgress(progress, 'document', error);
          }
        }
      );
      
      if (docUploadResult.success && docUploadResult.url) {
        documentUrl = docUploadResult.url;
      } else {
        const errorMsg = docUploadResult.error?.message || 'Erro desconhecido';
        toast({ title: "Aviso", description: `Falha no upload do documento: ${errorMsg}. O vídeo será salvo sem ele.`, variant: "default" });
      }
    }
    
    const speakersArray = videoData.speakers ? videoData.speakers.split(',').map(s => s.trim()).filter(s => s) : null;

    const { error: insertError } = await supabase
      .from('evolution_videos')
      .insert({
        title: videoData.title,
        description: videoData.description,
        event_date: videoData.event_date,
        speakers: speakersArray,
        category: videoData.category,
        video_url: videoData.video_url,
        thumbnail_url: thumbnailUrl,
        document_url: documentUrl,
        external_link: videoData.external_link,
        uploader_id: uploaderId,
      });

    if (insertError) throw insertError;
    return { success: true, error: null };

  } catch (error) {
    console.error('Erro ao adicionar vídeo de evolução:', error);
    toast({ title: "Erro ao Adicionar Vídeo", description: error.message || 'Erro desconhecido.', variant: "destructive" });
    return { success: false, error: { message: error.message || 'Erro desconhecido durante o processo.' } };
  }
};

export const updateEvolutionVideo = async (supabase, videoIdToUpdate, updatedData, uploaderId, toast, onProgress) => {
  let newDocumentUrl = updatedData.document_url;
  let newThumbnailUrl = updatedData.thumbnail_url;

  try {
    const youtubeVideoId = getYouTubeVideoId(updatedData.video_url);
    if (!youtubeVideoId) {
      throw new Error('Link do YouTube inválido.');
    }
    
    if (updatedData.thumbnailFile) {
      const thumbUploadResult = await uploadFileToSupabase(
        supabase, 
        updatedData.thumbnailFile, 
        EVOLUTION_THUMBNAILS_BUCKET, 
        uploaderId, 
        toast, 
        (progress, type, error) => {
          if (onProgress) {
            onProgress(progress, 'thumbnail', error);
          }
        }
      );
      
      if (thumbUploadResult.success && thumbUploadResult.url) {
        newThumbnailUrl = thumbUploadResult.url;
      } else {
        const errorMsg = thumbUploadResult.error?.message || 'Erro desconhecido';
        toast({ title: "Aviso", description: `Falha no upload da nova thumbnail: ${errorMsg}. A anterior será mantida ou a do YouTube será usada.`, variant: "default" });
        if (!newThumbnailUrl) newThumbnailUrl = getYouTubeThumbnailUrl(youtubeVideoId);
      }
    } else if (!newThumbnailUrl) { 
        newThumbnailUrl = getYouTubeThumbnailUrl(youtubeVideoId);
    }

    if (updatedData.documentFile) {
      const docUploadResult = await uploadFileToSupabase(
        supabase, 
        updatedData.documentFile, 
        EVOLUTION_DOCUMENTS_BUCKET, 
        uploaderId, 
        toast, 
        (progress, type, error) => {
          if (onProgress) {
            onProgress(progress, 'document', error);
          }
        }
      );
      
      if (docUploadResult.success && docUploadResult.url) {
        newDocumentUrl = docUploadResult.url;
      } else {
        const errorMsg = docUploadResult.error?.message || 'Erro desconhecido';
        toast({ title: "Aviso", description: `Falha no upload do novo documento: ${errorMsg}. O anterior será mantido.`, variant: "default" });
      }
    }
    
    const speakersArray = updatedData.speakers ? updatedData.speakers.split(',').map(s => s.trim()).filter(s => s) : null;
    
    const dataToUpdate = {
        title: updatedData.title,
        description: updatedData.description,
        event_date: updatedData.event_date,
        speakers: speakersArray,
        category: updatedData.category,
        video_url: updatedData.video_url,
        thumbnail_url: newThumbnailUrl,
        external_link: updatedData.external_link,
        updated_at: new Date().toISOString(),
    };
    
    if (newDocumentUrl !== undefined) dataToUpdate.document_url = newDocumentUrl; 

    const { error: updateError } = await supabase
        .from('evolution_videos')
        .update(dataToUpdate)
        .eq('id', videoIdToUpdate);

    if (updateError) throw updateError;
    return { success: true, error: null };

  } catch (error) {
    console.error('Erro ao atualizar vídeo de evolução:', error);
    toast({ title: "Erro ao Atualizar Vídeo", description: error.message || 'Erro desconhecido.', variant: "destructive" });
    return { success: false, error: { message: error.message || 'Erro desconhecido durante a atualização.'} };
  }
};

export const deleteEvolutionVideo = async (supabase, videoId, toast) => {
    try {
        const { data: video, error: fetchError } = await supabase
            .from('evolution_videos')
            .select('document_url, thumbnail_url')
            .eq('id', videoId)
            .single();

        if (fetchError) {
          console.error("Erro ao buscar vídeo para deletar:", fetchError);
          throw fetchError;
        }

        const { error: deleteError } = await supabase
            .from('evolution_videos')
            .delete()
            .eq('id', videoId);
        
        if (deleteError) {
          console.error("Erro ao deletar vídeo do DB:", deleteError);
          throw deleteError;
        }
        
        if (video && video.document_url) {
            const docPath = video.document_url.substring(video.document_url.indexOf(EVOLUTION_DOCUMENTS_BUCKET + '/') + (EVOLUTION_DOCUMENTS_BUCKET + '/').length);
            if (docPath) {
              const { error: docStorageError } = await supabase.storage.from(EVOLUTION_DOCUMENTS_BUCKET).remove([docPath]);
              if (docStorageError) console.warn("Falha ao remover documento do storage:", docStorageError.message);
            }
        }
        if (video && video.thumbnail_url && !video.thumbnail_url.includes('img.youtube.com')) { 
            const thumbPath = video.thumbnail_url.substring(video.thumbnail_url.indexOf(EVOLUTION_THUMBNAILS_BUCKET + '/') + (EVOLUTION_THUMBNAILS_BUCKET + '/').length);
            if (thumbPath) {
              const { error: thumbStorageError } = await supabase.storage.from(EVOLUTION_THUMBNAILS_BUCKET).remove([thumbPath]);
              if (thumbStorageError) console.warn("Falha ao remover thumbnail do storage:", thumbStorageError.message);
            }
        }
        return { success: true, error: null };
    } catch (error) {
        console.error('Erro completo ao deletar vídeo de evolução:', error);
        toast({ title: "Erro ao Deletar", description: `Não foi possível deletar o vídeo: ${error.message}`, variant: "destructive" });
        return { success: false, error: { message: error.message || 'Erro desconhecido ao deletar.'} };
    }
};