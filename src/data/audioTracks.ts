export interface AudioTrack {
  id: number;
  title: string;
  url: string;
}

// URLs de áudio royalty-free para fins de demonstração
export const audioTracks: AudioTrack[] = [
  {
    id: 1,
    title: "Meditação Cósmica (Google Drive)",
    url: "https://drive.google.com/file/d/1xn65YkU1K0PA7Ki9rdRIb38T3QeLwSKr/view?usp=sharing", 
  },
  {
    id: 2,
    title: "Fluxo Astral",
    url: "https://cdn.pixabay.com/audio/2022/03/15/meditation-112222.mp3",
  },
  {
    id: 3,
    title: "Oráculo Silencioso",
    url: "https://cdn.pixabay.com/audio/2022/03/15/cinematic-music-112222.mp3",
  },
];