import React, { useState, useEffect } from 'react';
import { useBackgroundMusic } from '@/hooks/useBackgroundMusic';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const MusicPlayer: React.FC = () => {
  const { isMuted, toggleMute, currentTrack } = useBackgroundMusic();
  const [isHovered, setIsHovered] = useState(false);
  const [audioLevel, setAudioLevel] = useState([0, 0, 0, 0, 0]);

  // Simular visualização de áudio quando não estiver mutado
  useEffect(() => {
    if (!isMuted) {
      const interval = setInterval(() => {
        setAudioLevel(prev => prev.map(() => Math.random() * 100));
      }, 100);
      return () => clearInterval(interval);
    } else {
      setAudioLevel([0, 0, 0, 0, 0]);
    }
  }, [isMuted]);

  return (
    <motion.div 
      className="fixed bottom-4 left-4 z-50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-center gap-2">
        {/* Visualização de áudio */}
        <AnimatePresence>
          {!isMuted && isHovered && (
            <motion.div 
              className="flex items-end gap-1 h-8 px-2 bg-card/80 backdrop-blur-sm rounded-full border border-primary/30"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
            >
              {audioLevel.map((level, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-primary rounded-full"
                  animate={{ height: `${Math.max(4, level * 0.6)}px` }}
                  transition={{ duration: 0.1 }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Botão principal */}
        <Button 
          onClick={toggleMute}
          variant="ghost"
          size="icon"
          className={cn(
            "rounded-full transition-all duration-300 p-2 h-12 w-12 relative overflow-hidden group",
            isMuted 
              ? "text-muted-foreground hover:text-primary bg-card/50 backdrop-blur-sm" 
              : "text-primary hover:bg-primary/10 bg-card/80 backdrop-blur-sm golden-glow",
            "shadow-lg border border-primary/30"
          )}
          title={isMuted ? "Desmutar Música de Fundo" : "Mutar Música de Fundo"}
        >
          {/* Efeito de onda quando ativo */}
          {!isMuted && (
            <motion.div
              className="absolute inset-0 bg-primary/10 rounded-full"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
          
          <motion.div
            animate={!isMuted ? { rotate: [0, 10, -10, 0] } : {}}
            transition={{ duration: 4, repeat: Infinity }}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </motion.div>

          {/* Ícone de música flutuante quando ativo */}
          {!isMuted && (
            <motion.div
              className="absolute -top-1 -right-1"
              animate={{ y: [0, -3, 0], opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Music className="w-3 h-3 text-primary" />
            </motion.div>
          )}
        </Button>

        {/* Tooltip com nome da faixa */}
        <AnimatePresence>
          {isHovered && currentTrack && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="absolute left-14 bottom-1 bg-card/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-primary/30 text-xs whitespace-nowrap"
            >
              <span className="text-muted-foreground">Tocando:</span>
              <span className="text-primary ml-1 font-medium">{currentTrack.title}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default MusicPlayer;