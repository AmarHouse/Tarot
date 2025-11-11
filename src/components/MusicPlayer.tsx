import React from 'react';
import { useBackgroundMusic } from '@/hooks/useBackgroundMusic';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { cn } from '@/lib/utils';

const MusicPlayer: React.FC = () => {
  const { currentTrack, isMuted, toggleMute, playNextTrack } = useBackgroundMusic();

  if (!currentTrack) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center space-x-2 p-2 bg-card/80 backdrop-blur-sm rounded-full shadow-lg border border-primary/30">
      
      {/* Botão de Mute/Unmute */}
      <Button 
        onClick={toggleMute} 
        variant="ghost" 
        size="icon"
        className={cn(
          "rounded-full transition-colors",
          isMuted ? "text-muted-foreground hover:text-primary" : "text-primary hover:bg-primary/10"
        )}
      >
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </Button>
      
      {/* Informação da Faixa */}
      <div className="hidden sm:block text-sm text-muted-foreground pr-2">
        <p className="flex items-center">
          <Music className="w-4 h-4 mr-1 text-primary" />
          {currentTrack.title}
        </p>
      </div>
      
      {/* Botão Próxima Faixa (Opcional, mas útil para controle) */}
      {/* <Button 
        onClick={playNextTrack} 
        variant="ghost" 
        size="icon"
        className="rounded-full text-muted-foreground hover:text-primary"
      >
        <SkipForward className="w-4 h-4" />
      </Button> */}
    </div>
  );
};

export default MusicPlayer;