import { uploadFileToSupabase } from '@/services/appDataService';

export const handleCreateNews = async (supabase, newNewsData, currentUser, toastFn, logoutFn, onProgress) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido para criar notícia.", variant: "destructive" });
    return { success: false };
  }
  if (!newNewsData.title || !newNewsData.content || !newNewsData.category) {
    toastFn({ title: "Erro", description: "Título, conteúdo e categoria são obrigatórios.", variant: "destructive" });
    return { success: false };
  }

  let imageUrl = null; 
  if (newNewsData.imageFile) { 
    const uploadResult = await uploadFileToSupabase(
      supabase, 
      newNewsData.imageFile, 
      'news-images', 
      null, 
      toastFn, 
      onProgress
    );
    
    if (uploadResult.success && uploadResult.url) {
        imageUrl = uploadResult.url;
    } else {
        const errorMsg = uploadResult.error?.message || 'Erro desconhecido';
        toastFn({ title: "Aviso: Upload da Imagem Falhou", description: `Não foi possível fazer o upload da imagem: ${errorMsg}. A notícia será criada sem imagem.`, variant: "default" });
    }
  }

  const newsItem = {
    title: newNewsData.title,
    content: newNewsData.content,
    category: newNewsData.category,
    image_url: imageUrl,
    author_id: currentUser.id,
    author_name: currentUser.full_name,
  };
  
  const { error } = await supabase.from('news_items').insert([newsItem]);
  if (error) {
    toastFn({ title: "Erro ao Criar Notícia", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false, error };
  } else {
    toastFn({ title: "Notícia Criada", description: "Nova notícia publicada com sucesso!" });
    return { success: true };
  }
};

export const handleDeleteNews = async (supabase, newsId, toastFn, logoutFn) => {
  if (!supabase) {
    toastFn({ title: "Erro Crítico", description: "Cliente Supabase não fornecido para excluir notícia.", variant: "destructive" });
    return { success: false };
  }

  const { data: newsItem, error: fetchError } = await supabase
    .from('news_items')
    .select('image_url')
    .eq('id', newsId)
    .single();

  if (fetchError) {
    toastFn({ title: "Erro ao Buscar Notícia", description: `Não foi possível encontrar a notícia para exclusão: ${fetchError.message}`, variant: "destructive" });
    return { success: false };
  }

  const { error } = await supabase.from('news_items').delete().eq('id', newsId);
  if (error) {
    toastFn({ title: "Erro ao Excluir Notícia", description: error.message, variant: "destructive" });
    if (error.message.includes("JWT") && logoutFn) logoutFn(true);
    return { success: false };
  } else {
    if (newsItem && newsItem.image_url) {
        try {
            const imagePath = newsItem.image_url.substring(newsItem.image_url.indexOf('news-images/') + 'news-images/'.length);
            if (imagePath) {
                const { error: storageError } = await supabase.storage.from('news-images').remove([imagePath]);
                if (storageError) {
                    console.warn("Falha ao remover imagem do storage:", storageError.message);
                    toastFn({ title: "Aviso", description: "Notícia excluída, mas houve falha ao remover a imagem associada do armazenamento.", variant: "default" });
                }
            }
        } catch (e) {
            console.warn("Erro ao tentar remover imagem do storage:", e.message);
        }
    }
    toastFn({ title: "Notícia Excluída", description: "Notícia removida com sucesso." });
    return { success: true };
  }
};