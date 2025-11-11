export interface AudioTrack {
  id: number;
  title: string;
  url: string;
}

// Usando uma única faixa mística de domínio público que permite hotlinking
export const audioTracks: AudioTrack[] = [
  {
    id: 1,
    title: "Mística Profunda",
    url: "https://www.bensound.com/bensound-music/bensound-meditation.mp3", 
  },
];