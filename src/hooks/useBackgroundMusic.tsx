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

  // Efeito para carregar e tocar a nova faixa
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && currentTrack) {
      audio.src = currentTrack.url;
      audio.load();
      
      if (!isMuted) {
        // Tenta tocar. Pode falhar se não houver interação do usuário.
        audio.play().catch(e => console.log("Playback blocked by browser:", e));
      }
    }
  }, [currentTrack, isMuted]);

  // Efeito para gerenciar o mute (APLICADO IMEDIATAMENTE)
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      // Aplica o estado de mute imediatamente
      audio.muted = isMuted;
      
      if (!isMuted && audio.paused && currentTrack) {
        // Tenta tocar se desmutado e pausado (ex: após a primeira interação)
        audio.play().catch(e => console.log("Playback blocked on unmute:", e));
      }
    }
  }, [isMuted, currentTrack]); // Mantendo currentTrack como dependência por segurança

  const toggleMute = useCallback(() => {
    setIsMuted(prev => !prev);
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