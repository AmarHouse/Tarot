import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";

import { Card } from "@/data/tarotDeck";
import { drawThreeCards } from "@/utils/tarotLogic";
import { generateInterpretation, generateConcatenatedSpeech } from "@/utils/api";
import { showSuccess, showError } from "@/utils/toast";

import TarotCard from "./TarotCard";
import PersonalInfoForm from "./PersonalInfoForm";
import ReadingReport from "./ReadingReport";

import { Button } from "@/components/ui/button";
import { Loader2, Volume2, Download, Music } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTarotDeck } from "@/hooks/use-tarot-deck";
import { downloadReadingAsPDF } from "@/utils/pdfGenerator";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";

export interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  birthHour: number;
  birthMinute: number;
  birthPlace: string;
  gender: "masculine" | "feminine";
  zodiacSign: string;
  moonSign: string;
  ascendant: string;
}

type AppState =
  | "PERSONAL_INFO"
  | "SHUFFLING_IDLE"
  | "DRAWING"
  | "REVEALING"
  | "WAITING_FOR_AI"
  | "TYPING" // Novo estado para o efeito de digitação
  | "READING_COMPLETE";

const ORACLE_IMAGE_URL =
  "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

// -------------------------------------------------------------------------

const ReadingArea: React.FC = () => {
  const { deck, cardBackImage } = useTarotDeck();
  const { shuffleAndPlay } = useBackgroundMusic();

  // ----- state -----------------------------------------------------------
  const [appState, setAppState] = useState<AppState>("PERSONAL_INFO");
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);

  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);

  const [interpretationText, setInterpretationText] = useState("");
  const [displayedText, setDisplayedText] = useState("");

  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [isAudioGenerating, setIsAudioGenerating] = useState(false);

  // audio state
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [readingDate, setReadingDate] = useState<Date | null>(null);

  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  // ----- handlers (inside component → closures work) ---------------------

  const startAudioGeneration = useCallback((text: string) => {
    setIsAudioGenerating(true);
    generateConcatenatedSpeech(text)
      .then((url) => {
        setAudioUrl(url);
        if (!audioPlayerRef.current) {
          audioPlayerRef.current = new Audio();
          audioPlayerRef.current.volume = 1.0;
          audioPlayerRef.current.loop = false;
        }
        audioPlayerRef.current.src = url;
        audioPlayerRef.current.load();
        showSuccess("Áudio da interpretação pronto para reprodução!");
      })
      .catch((e) => {
        console.error(e);
        showError("Falha ao gerar áudio. Tente novamente.");
      })
      .finally(() => setIsAudioGenerating(false));
  }, []);

  const handlePersonalInfoSubmit = useCallback(
    (info: PersonalInfo) => {
      setPersonalInfo(info);
      setAppState("SHUFFLING_IDLE");
      shuffleAndPlay();
      showSuccess(`Bem‑vindo(a), ${info.name}!`);
    },
    [shuffleAndPlay]
  );

  const drawCards = useCallback(async () => {
    if (appState !== "SHUFFLING_IDLE" && appState !== "READING_COMPLETE") return;

    try {
      setAppState("DRAWING");
      setInterpretationText("");
      setDisplayedText("");
      setRevealedIndices([]);
      setAudioUrl(null);
      audioPlayerRef.current?.pause();

      if (audioPlayerRef.current?.src) {
        URL.revokeObjectURL(audioPlayerRef.current.src);
        audioPlayerRef.current.src = "";
      }

      showSuccess("Baralho parado. Escolhendo suas três cartas do destino…");
      await new Promise((r) => setTimeout(r, 1000));

      const cards = drawThreeCards(deck);
      setDrawnCards(cards);
      setReadingDate(new Date());
      setAppState("REVEALING");
      showSuccess("Três cartas sorteadas! Toque em cada uma para revelar.");
    } catch (e) {
      showError("Erro ao sortear as cartas.");
      setAppState("SHUFFLING_IDLE");
    }
  }, [appState, deck]);

  const revealCard = useCallback(
    (index: number) => {
      if (
        appState !== "REVEALING" ||
        drawnCards.length === 0 ||
        revealedIndices.includes(index)
      )
        return;

      const newRevealed = [...revealedIndices, index];
      setRevealedIndices(newRevealed);
      showSuccess(`Carta revelada: ${drawnCards[index].name}!`);

      if (newRevealed.length === 3) {
        setAppState("WAITING_FOR_AI");
        showSuccess("O Oráculo está tecendo a tapeçaria do seu destino...");
        generateInterpretation(drawnCards, personalInfo)
          .then((text) => {
            const cleanText = (text ?? "").trim();
            setInterpretationText(cleanText);
            setAppState("TYPING"); // Inicia o efeito de digitação
          })
          .catch((e) => {
            console.error(e);
            showError("O oráculo está temporariamente indisponível.");
            setAppState("REVEALING");
          });
      }
    },
    [appState, drawnCards, revealedIndices, personalInfo]
  );

  const resetReading = useCallback(() => {
    setAppState("SHUFFLING_IDLE");
    setDrawnCards([]);
    setRevealedIndices([]);
    setInterpretationText("");
    setDisplayedText("");
    if (audioPlayerRef.current?.src) {
      URL.revokeObjectURL(audioPlayerRef.current.src);
      audioPlayerRef.current.src = "";
    }
    setAudioUrl(null);
    setReadingDate(null);
    audioPlayerRef.current?.pause();
  }, []);

  const handlePlayAudio = useCallback(() => {
    const a = audioPlayerRef.current;
    if (a && audioUrl) {
      if (a.paused) {
        a.play().catch(() => showError("Reprodução automática bloqueada."));
      } else {
        a.pause();
      }
    }
  }, [audioUrl]);

  const handleDownloadPDF = useCallback(async () => {
    if (!readingDate || drawnCards.length === 0 || !interpretationText) {
      showError("A leitura deve estar completa para gerar o PDF.");
      return;
    }
    setIsPdfGenerating(true);
    try {
      const filename = `Consulta_Tarot_${personalInfo?.name || "Anonimo"}_${readingDate
        .toISOString()
        .split("T")[0]}.pdf`;
      await downloadReadingAsPDF("reading-report-content", filename);
      showSuccess("Download da consulta concluído!");
    } catch (e) {
      console.error(e);
      showError("Falha ao gerar o arquivo PDF.");
    } finally {
      setIsPdfGenerating(false);
    }
  }, [readingDate, drawnCards, interpretationText, personalInfo]);

  const handleDownloadAudio = useCallback(() => {
    if (!audioUrl) {
      showError("Áudio não está pronto para download.");
      return;
    }
    const link = document.createElement("a");
    link.href = audioUrl;
    const filename = `Consulta_Tarot_Audio_${
      personalInfo?.name || "Anonimo"
    }_${readingDate?.toISOString().split("T")[0] || "data"}.mp3`;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showSuccess("Download do áudio iniciado!");
  }, [audioUrl, personalInfo, readingDate]);

  // ----- Typewriter Effect and Audio Generation Trigger ------------------
  useEffect(() => {
    if (appState === "TYPING" && interpretationText.length > 0) {
      let i = 0;
      setDisplayedText(""); // Limpa o texto antes de começar a digitar
      
      const typingInterval = setInterval(() => {
        if (i < interpretationText.length) {
          setDisplayedText(prev => prev + interpretationText.charAt(i));
          i++;
        } else {
          clearInterval(typingInterval);
          setAppState("READING_COMPLETE"); // Transição para completo
          startAudioGeneration(interpretationText); // Inicia a geração de áudio
        }
      }, 30); // Velocidade de digitação (30ms por caractere)

      return () => clearInterval(typingInterval);
    }
  }, [appState, interpretationText, startAudioGeneration]);


  // ----- render ----------------------------------------------------------

  if (appState === "PERSONAL_INFO") {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        {/* Removido o bloco de texto introdutório */}
        <PersonalInfoForm
          onSubmit={handlePersonalInfoSubmit}
          isLoading={false}
        />
      </div>
    );
  }

  const isShufflingIdle = appState === "SHUFFLING_IDLE";
  const isDrawing = appState === "DRAWING";
  const isRevealing = appState === "REVEALING";
  const isWaitingForAI = appState === "WAITING_FOR_AI";
  const isTyping = appState === "TYPING"; // Novo estado
  const isComplete = appState === "READING_COMPLETE";
  const hasDrawnCards = drawnCards.length > 0;
  const isAudioReady = isComplete && audioUrl && !isAudioGenerating;

  return (
    <div className="p-2 md:p-8 max-w-6xl mx-auto">
      {/* Greeting */}
      {personalInfo && (
        <div className="text-center mb-4 sm:mb-6 space-y-1 p-3 border-b border-primary/20">
          <p className="text-lg font-serif text-primary">{personalInfo.name}</p>
          <p className="text-xs sm:text-sm text-muted-foreground flex justify-center flex-wrap gap-x-4">
            <span>☀️ Sol: {personalInfo.zodiacSign}</span>
            <span>🌙 Lua: {personalInfo.moonSign}</span>
            <span>⬆️ Asc: {personalInfo.ascendant}</span>
          </p>
        </div>
      )}

      {/* Shuffle / start */}
      {isShufflingIdle && (
        <div id="start-screen" className="text-center transition-opacity duration-500">
          <h2 className="text-2xl sm:text-3xl font-serif mb-3 text-primary">
            O Baralho Cósmico Está em Movimento
          </h2>
          <p className="text-base sm:text-lg mb-6 text-muted-foreground">
            Concentre‑se na sua pergunta mais profunda.
          </p>

          <img
            src={ORACLE_IMAGE_URL}
            alt="Oráculo"
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover mx-auto mb-6 border-4 border-primary shadow-xl oracle-pulse-animation"
          />

          {/* Animação de Embaralhamento 3D */}
          <div
            className="flex justify-center items-center h-56 sm:h-64 my-8 relative perspective-1000 transform-style-3d cursor-pointer"
            onClick={drawCards}
          >
            {[...Array(5)].map((_, i) => {
              const initialTransformX = i * 2 - 4;
              const initialTransformY = i * 2 - 4;
              const initialRotate = i * 1 - 2;

              const style = {
                '--tw-translate-x': `${initialTransformX}px`,
                '--tw-translate-y': `${initialTransformY}px`,
                '--tw-rotate': `${initialRotate}deg`,
                zIndex: 5 - i,
                animationDelay: `${i * -0.4}s`,
                animationDirection: i % 2 === 0 ? 'alternate' : 'alternate-reverse',
                backgroundImage: `url(${cardBackImage})`,
                backgroundSize: "cover",
              } as React.CSSProperties;

              return (
                <div
                  key={i}
                  className="absolute w-[120px] h-[180px] sm:w-[150px] sm:h-[225px] bg-primary rounded-lg shadow-2xl border-2 border-primary/50 shuffling-animation"
                  style={style}
                />
              );
            })}
          </div>

          <Button
            id="draw-btn"
            onClick={drawCards}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl mt-6 text-base sm:text-lg px-6 py-5"
            disabled={isDrawing || isWaitingForAI || isComplete}
          >
            Tirar 3 cartas
          </Button>
        </div>
      )}

      {/* Cards area */}
      {(hasDrawnCards || isDrawing || isRevealing || isWaitingForAI || isTyping || isComplete) &&
        !isShufflingIdle && (
          <>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-center mb-6 text-primary">
              O Caminho Revelado
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 justify-items-center gap-6 sm:gap-8 mb-8 sm:mb-10">
              {["Passado", "Presente", "Futuro"].map((position, idx) => (
                <TarotCard
                  key={idx}
                  position={position as "Passado" | "Presente" | "Futuro"}
                  card={drawnCards[idx] ?? null}
                  isRevealed={revealedIndices.includes(idx)}
                  onReveal={() => revealCard(idx)}
                />
              ))}
            </div>
          </>
        )}

      {/* AI thinking banner */}
      {isWaitingForAI && (
        <div className="text-center my-6 p-4 bg-secondary border border-primary/50 rounded-xl shadow-2xl">
          <Loader2 className="w-8 h-8 animate-spin inline-block mr-3 text-primary" />
          <span className="text-base sm:text-xl font-serif font-bold text-secondary-foreground">
            O Oráculo está tecendo a tapeçaria do seu destino...
          </span>
        </div>
      )}

      {/* Interpretation */}
      {(displayedText.length > 0 || isTyping || isComplete) && (
        <div className="mt-8 p-4 sm:p-8 bg-card border border-primary/30 rounded-xl shadow-2xl">
          
          {/* Imagem do Oráculo no topo da interpretação */}
          <img 
            src={ORACLE_IMAGE_URL} 
            alt="Oráculo" 
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover mx-auto mb-4 border-4 border-primary shadow-lg oracle-pulse-animation"
          />

          <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3 text-primary border-b border-primary/50 pb-2 text-center">
            A Mensagem do Oráculo
          </h3>
          <p className="interpretation whitespace-pre-wrap text-card-foreground leading-relaxed min-h-16 text-base sm:text-lg">
            {displayedText}
            {isTyping && <span className="animate-pulse">|</span>} {/* Cursor de digitação */}
          </p>

          <div className="flex justify-end space-x-2 sm:space-x-4 mt-6 sm:mt-8 flex-wrap gap-2">
            {/* PDF */}
            <Button
              id="download-pdf-btn"
              onClick={handleDownloadPDF}
              disabled={!isComplete || isPdfGenerating}
              variant="secondary"
              className="border border-primary/50 text-primary hover:bg-secondary/80 text-xs sm:text-sm"
            >
              {isPdfGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin text-primary" />
                  Gerando PDF...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Baixar PDF
                </>
              )}
            </Button>

            {/* Play / Pause audio */}
            <Button
              id="play-audio-btn"
              onClick={handlePlayAudio}
              disabled={!isAudioReady && !isAudioGenerating}
              className={cn(
                "text-white text-xs sm:text-sm",
                isAudioReady ? "bg-green-600 hover:bg-green-700" : "bg-gray-500 cursor-not-allowed"
              )}
            >
              {isAudioGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Gerando Áudio...
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 mr-2" />
                  {audioPlayerRef.current && !audioPlayerRef.current.paused
                    ? "Pausar Áudio"
                    : "Ouvir Interpretação"}
                </>
              )}
            </Button>

            {/* Download audio */}
            <Button
              id="download-audio-btn"
              onClick={handleDownloadAudio}
              disabled={!isAudioReady}
              variant="outline"
              className="border border-primary/50 text-primary hover:bg-secondary/80 text-xs sm:text-sm"
            >
              <Music className="w-4 h-4 mr-2" />
              Baixar Áudio
            </Button>
          </div>
        </div>
      )}
      
      {/* Reset Button */}
      {isComplete && (
        <div className="text-center mt-8">
            <Button 
                onClick={resetReading} 
                variant="outline" 
                size="lg"
                className="border-2 border-primary text-primary hover:bg-primary/10"
            >
                Fazer Nova Leitura
            </Button>
        </div>
      )}


      {/* Instruction when cards are drawn but not revealed */}
      {isRevealing && revealedIndices.length < 3 && (
        <div className="text-center my-6 p-3 bg-secondary border border-primary/50 rounded-lg shadow-md">
          <p className="text-base sm:text-xl font-serif text-primary mb-1">
            ✨ Toque em qualquer carta para revelar seu destino!
          </p>
        </div>
      )}

      {/* Hidden report for PDF capture */}
      {isComplete && personalInfo && readingDate && (
        <div className="absolute -left-[9999px] -top-[9999px]">
          <ReadingReport
            drawnCards={drawnCards}
            interpretationText={interpretationText}
            personalInfo={personalInfo}
            readingDate={readingDate}
          />
        </div>
      )}
    </div>
  );
};

export default ReadingArea;