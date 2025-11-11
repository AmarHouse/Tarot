export interface AudioTrack {
  id: number;
  title: string;
  url: string;
}

// URLs de áudio royalty-free para fins de demonstração
export const audioTracks: AudioTrack[] = [
  {
    id: 1,
    title: "Meditação Cósmica",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", 
  },
  {
    id: 2,
    title: "Fluxo Astral",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: 3,
    title: "Oráculo Silencioso",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
];