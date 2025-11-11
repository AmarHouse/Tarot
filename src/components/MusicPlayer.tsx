import React from 'react';
import { useBackgroundMusic } from '@/hooks/useBackgroundMusic';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';

const MusicPlayer: React.FC = () => {
  const { isMuted, toggleMute } = useBackgroundMusic();

  return (
    <div className="fixed bottom-4 left-4 z-50">
      
      {/* Botão de Mute/Unmute */}
      <Button 
        onClick={toggleMute} 
        variant="ghost" 
        size="icon"
        className={cn(
          "rounded-full transition-colors p-2 h-10 w-10", // Tamanho pequeno
          isMuted 
            ? "text-muted-foreground hover:text-primary bg-card/50 backdrop-blur-sm" 
            : "text-primary hover:bg-primary/10 bg-card/80 backdrop-blur-sm",
          "shadow-lg border border-primary/30"
        )}
        title={isMuted ? "Desmutar Música de Fundo" : "Mutar Música de Fundo"}
      >
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </Button>
      
    </div>
  );
};

export default MusicPlayer;