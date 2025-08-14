import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Image } from 'lucide-react';

export const ImageWithFallback = ({ src, alt, className, fallbackIcon: FallbackIcon = Image }) => {
  const [error, setError] = useState(false);
  
  useEffect(() => {
    setError(false);
  }, [src]);

  const handleError = () => {
    setError(true);
  };
  
  if (error || !src) {
    return (
      <div className={cn("bg-secondary flex items-center justify-center", className)}>
        <FallbackIcon className="w-10 h-10 text-muted-foreground" />
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className={className}
      onError={handleError}
    />
  );
};