import React from 'react';
import { Toaster } from '@/components/ui/toaster';

const SupabaseConnectionError = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="bg-card p-8 rounded-xl shadow-2xl text-center">
        <h1 className="text-2xl font-bold text-destructive mb-4">Supabase não conectado!</h1>
        <p className="text-muted-foreground mb-6">
          Por favor, conecte seu projeto Supabase clicando no botão "Supabase" no canto superior direito para utilizar a intranet.
        </p>
        <img  alt="Conectar Supabase" class="w-64 h-auto mx-auto" src="https://images.unsplash.com/photo-1643101807331-21a4a3f081d5" />
      </div>
      <Toaster />
    </div>
  );
};

export default SupabaseConnectionError;