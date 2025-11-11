import { MadeWithDyad } from "@/components/made-with-dyad";
import ReadingArea from "@/components/ReadingArea";
import { MusicProvider } from "@/hooks/useBackgroundMusic";
import MusicPlayer from "@/components/MusicPlayer";

const Index = () => {
  return (
    <MusicProvider>
      <div className="min-h-screen flex flex-col">
        <main className="flex-grow p-4">
          <ReadingArea />
        </main>
        <MusicPlayer />
        <MadeWithDyad />
      </div>
    </MusicProvider>
  );
};

export default Index;