import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from "@/components/ui/progress";
import { PlusCircle, Loader2, Edit2, Trash2, Image as ImageIcon, Upload } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/components/ui/use-toast';
import { ROLES } from '@/config/roles';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';

const NewsPage = ({ newsItems, currentUser, createNewsHandler, deleteNewsHandler }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newNewsData, setNewNewsData] = useState({ title: '', category: 'Geral', content: '', image_url: '', imageFile: null });
  const [selectedNews, setSelectedNews] = useState(null);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  
  const { toast } = useToast();
  const canCreateNews = currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.GERENTE || currentUser.role === ROLES.RH;

  useEffect(() => {
    if (!showCreateModal) {
      setNewNewsData({ title: '', category: 'Geral', content: '', image_url: '', imageFile: null });
      setImagePreview('');
      setUploadProgress(0);
      setIsUploading(false);
    }
  }, [showCreateModal]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewNewsData(prev => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (value) => {
    setNewNewsData(prev => ({ ...prev, category: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setNewNewsData(prev => ({ ...prev, imageFile: file }));
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result);
        reader.readAsDataURL(file);
      } else {
        toast({ title: "Arquivo Inválido", description: "Apenas arquivos de imagem são permitidos.", variant: "destructive" });
        e.target.value = null;
      }
    } else {
      setNewNewsData(prev => ({ ...prev, imageFile: null }));
      setImagePreview('');
    }
  };

  const handleProgressCallback = (progress) => {
    if (progress && typeof progress.loaded === 'number' && typeof progress.total === 'number') {
      setUploadProgress(Math.round((progress.loaded / progress.total) * 100));
    } else if (progress === null) {
      setUploadProgress(100);
    }
  };

  const handleSubmit = async () => {
    if (!newNewsData.title || !newNewsData.content) {
      toast({ title: "Campos Obrigatórios", description: "Título e conteúdo são obrigatórios.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    
    const result = await createNewsHandler(
      newNewsData, 
      newNewsData.imageFile, 
      setNewNewsData, 
      setShowCreateModal, 
      handleProgressCallback
    );
    
    setIsUploading(false);
    
    if (result && result.success) {
      toast({ title: "Notícia Criada!", description: `"${newNewsData.title}" foi publicada com sucesso.`, variant: "success" });
    }
  };

  const handleDeleteNews = async (newsId, newsTitle) => {
    const result = await deleteNewsHandler(newsId);
    if (result && result.success) {
      toast({ title: "Notícia Excluída!", description: `"${newsTitle}" foi removida.`, variant: "success" });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Data inválida";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return "Data inválida";
    }
  };

  const handleNewsClick = (news) => {
    setSelectedNews(news);
    setShowNewsModal(true);
  };

  return (
    <div className="space-y-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-center gap-4"
      >
        <h1 className="text-3xl font-bold text-foreground">Notícias</h1>
        {canCreateNews && (
          <Button onClick={() => setShowCreateModal(true)} className="w-full sm:w-auto">
            <PlusCircle className="w-5 h-5 mr-2" /> Criar Notícia
          </Button>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {newsItems && newsItems.length > 0 ? newsItems.map((news, index) => (
          <motion.div
            key={news.id || index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            className="bg-card rounded-xl shadow-lg border border-border overflow-hidden card-hover group cursor-pointer"
            onClick={() => handleNewsClick(news)}
          >
            <div className="aspect-video bg-muted overflow-hidden">
              <ImageWithFallback 
                src={news.image_url} 
                alt={news.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                fallbackIcon={ImageIcon}
              />
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <span className="bg-primary/10 text-primary text-xs font-medium px-2 py-1 rounded">
                  {news.category}
                </span>
                <span className="text-muted-foreground text-xs">{formatDate(news.created_at)}</span>
              </div>
              <h3 className="font-semibold text-lg mb-2 text-foreground line-clamp-2">{news.title}</h3>
              <p className="text-muted-foreground text-sm line-clamp-3 mb-4">{news.content}</p>
              <div className="flex justify-between items-center">
                <span className="text-xs text-muted-foreground">Por {news.author_name || "Intranet"}</span>
                {canCreateNews && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja excluir a notícia "{news.title}"? Esta ação não pode ser desfeita.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => handleDeleteNews(news.id, news.title)}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </div>
          </motion.div>
        )) : (
          <div className="col-span-full text-center py-10">
            <ImageIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhuma notícia publicada ainda.</p>
            {canCreateNews && <p className="text-sm text-muted-foreground mt-2">Clique em "Criar Notícia" para começar.</p>}
          </div>
        )}
      </div>

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Criar Nova Notícia</DialogTitle>
            <DialogDescription>Preencha os detalhes da notícia que será publicada.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Título*</Label>
              <Input 
                id="title" 
                name="title" 
                value={newNewsData.title} 
                onChange={handleInputChange} 
                disabled={isUploading}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">Categoria</Label>
              <Select value={newNewsData.category} onValueChange={handleCategoryChange} disabled={isUploading}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Geral">Geral</SelectItem>
                  <SelectItem value="RH">RH</SelectItem>
                  <SelectItem value="TI">TI</SelectItem>
                  <SelectItem value="Comunicados">Comunicados</SelectItem>
                  <SelectItem value="Eventos">Eventos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="imageFile">Imagem (opcional)</Label>
              <Input 
                id="imageFile" 
                name="imageFile" 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange} 
                disabled={isUploading}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
            </div>
            {imagePreview && (
              <div className="space-y-1.5">
                <Label>Prévia da Imagem</Label>
                <ImageWithFallback 
                  src={imagePreview} 
                  alt="Prévia" 
                  className="rounded-md border border-border max-h-40 object-contain w-full"
                  fallbackIcon={ImageIcon}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="content">Conteúdo*</Label>
              <Textarea 
                id="content" 
                name="content" 
                value={newNewsData.content} 
                onChange={handleInputChange} 
                rows={6}
                disabled={isUploading}
              />
            </div>
            {isUploading && newNewsData.imageFile && (
              <div className="mt-4 space-y-2">
                <Label>Fazendo upload da imagem... {uploadProgress}%</Label>
                <Progress value={uploadProgress} className="w-full h-2" />
              </div>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={isUploading}>Cancelar</Button>
            </DialogClose>
            <Button onClick={handleSubmit} disabled={isUploading}>
              {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Publicando...</> : 'Publicar Notícia'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedNews && (
        <Dialog open={showNewsModal} onOpenChange={setShowNewsModal}>
          <DialogContent className="sm:max-w-2xl md:max-w-3xl lg:max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">{selectedNews.title}</DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                Publicado por {selectedNews.author_name || "Intranet"} em {formatDate(selectedNews.created_at)} na categoria {selectedNews.category}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              {selectedNews.image_url && (
                <ImageWithFallback 
                  src={selectedNews.image_url} 
                  alt={selectedNews.title} 
                  className="w-full h-auto max-h-96 object-contain rounded-lg shadow-md"
                  fallbackIcon={ImageIcon}
                />
              )}
              <div className="prose prose-sm lg:prose-base max-w-none text-foreground whitespace-pre-wrap break-words">
                {selectedNews.content}
              </div>
            </div>
            <DialogFooter className="mt-6">
              <DialogClose asChild>
                <Button variant="outline">Fechar</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default NewsPage;