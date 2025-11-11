import { MadeWithDyad } from "@/components/made-with-dyad";
import ReadingArea from "@/components/ReadingArea";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col dark">
      <main className="flex-grow p-4">
        <ReadingArea />
      </main>
      <MadeWithDyad />
    </div>
  );
};

export default Index;