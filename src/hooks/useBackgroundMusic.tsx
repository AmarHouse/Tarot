import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { audioTracks, AudioTrack } from '@/data/audioTracks';

interface MusicContextType {
  currentTrack: AudioTrack | null;
  isMuted: boolean;
  toggleMute: () => void;
  playNextTrack: () => void;
  shuffleAndPlay: () => void;
}

const MusicContext = React.createContext<MusicContextType | undefined>(undefined);

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState(false); // Começa DESMUTADO
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  
  // Sorteia uma ordem inicial aleatória
  const shuffledTracks = useMemo(() => {
    const array = [...audioTracks];
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }, []);
  
  const currentTrack = shuffledTracks[currentTrackIndex] || null;
  
  // Cria e gerencia o elemento de áudio
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Lógica para tocar a próxima faixa quando a atual terminar (mantida, mas não usada se loop=true)
  const playNextTrack = useCallback(() => {
    setCurrentTrackIndex(prevIndex => (prevIndex + 1) % shuffledTracks.length);
  }, [shuffledTracks.length]);
  
  // Inicializa o elemento de áudio
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true; // GARANTINDO O LOOP AQUI
      audioRef.current.volume = 0.3; // Volume baixo para música de fundo
      // Define o estado inicial de mute
      audioRef.current.muted = isMuted; 
    }
    
    const audio = audioRef.current;
    
    // Limpeza
    return () => {
      audio.pause();
      audio.src = '';
    };
  }, []); // Dependência vazia para rodar apenas na montagem

  // Efeito para carregar a nova faixa (não tenta tocar aqui)
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && currentTrack) {
      audio.src = currentTrack.url;
      audio.load();
      
      // Se não estiver mutado, tenta tocar (pode ser bloqueado)
      if (!isMuted) {
        audio.play().catch(e => console.log("Playback blocked by browser on load:", e));
      }
    }
  }, [currentTrack]);

  // Efeito para gerenciar o mute (apenas aplica a propriedade muted)
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.muted = isMuted;
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const newMutedState = !prev;
      const audio = audioRef.current;
      
      if (audio) {
        audio.muted = newMutedState; // Aplica o mute imediatamente
        
        // Se estiver desmutando E o áudio estiver pausado, tenta tocar
        if (!newMutedState && audio.paused) {
          audio.play().catch(e => console.log("Playback blocked on unmute:", e));
        }
      }
      
      return newMutedState;
    });
  }, []);
  
  const shuffleAndPlay = useCallback(() => {
    // Reinicia a ordem e toca
    setCurrentTrackIndex(Math.floor(Math.random() * shuffledTracks.length));
    setIsMuted(false);
    
    // Tenta tocar imediatamente
    const audio = audioRef.current;
    if (audio && audio.paused) {
        audio.play().catch(e => console.log("Playback blocked on shuffleAndPlay:", e));
    }
  }, [shuffledTracks.length]);

  return (
    <MusicContext.Provider value={{ currentTrack, isMuted, toggleMute, playNextTrack, shuffleAndPlay }}>
      {children}
    </MusicContext.Provider>
  );
};

export const useBackgroundMusic = () => {
  const context = React.useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useBackgroundMusic must be used within a MusicProvider');
  }
  return context;
};