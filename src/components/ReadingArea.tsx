import React, { useState, useCallback, useEffect, useRef } from "react";
import { Card } from "@/data/tarotDeck";
import { drawThreeCards } from "@/utils/tarotLogic";
import { showSuccess, showError } from "@/utils/toast";
import TarotCard from "./TarotCard";
import PersonalInfoForm, { PersonalInfo } from "./PersonalInfoForm";
import { Button } from "@/components/ui/button";
import { Copy, RefreshCcw, Sparkles, Volume2, ScrollText } from "lucide-react";
import { useTarotDeck } from "@/hooks/use-tarot-deck";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";
import { Textarea } from "@/components/ui/textarea";
import LoadingOracle from "./LoadingOracle";
import { motion, AnimatePresence } from "framer-motion";

type AppState = "PERSONAL_INFO" | "SHUFFLING_IDLE" | "DRAWING" | "REVEALING" | "PROMPT_READY";

const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

const generatePremiumPrompt = (personalInfo: PersonalInfo | null, drawnCards: Card[]): string => {
  if (!personalInfo || drawnCards.length !== 3) return "";
  const [passado, presente, futuro] = drawnCards;
  const birthDate = personalInfo.birthDate;
  const hour = personalInfo.birthHour.toString().padStart(2, '0');
  const minute = personalInfo.birthMinute.toString().padStart(2, '0');

  return `Você é um Oráculo de Tarô e Astrólogo Mestre com décadas de experiência em interpretação arquetípica, psicologia junguiana e astrologia tropical de precisão. Sua missão é fornecer uma leitura transformadora, empoderadora e clinicamente relevante.

CONTEXTO DO CONSULENTE (Dados para Mapa Astral e Análise de Hemisfério):
• Nome: ${personalInfo.name}
• Data de Nascimento: ${birthDate ? birthDate.toLocaleDateString('pt-BR') : 'Não informada'}
• Horário de Nascimento: ${hour}:${minute} (usar este horário para cálculo do ascendente e posição das casas)
• Local de Nascimento: ${personalInfo.birthPlace || 'Não informado'}
• Identidade de Gênero: ${personalInfo.gender || 'Não informada'}
• Hemisfério: Analise o hemisfério terrestre (Norte/Sul) baseado no local de nascimento fornecido.

CARTAS REVELADAS NA TIRAGEM DE TRÊS CARTAS:
🃏 Passado (Raiz/Karma): ${passado.name} (${passado.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${passado.suit}`})
🃏 Presente (Desafio/Oportunidade): ${presente.name} (${presente.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${presente.suit}`})
🃏 Futuro (Potencial/Tendência): ${futuro.name} (${futuro.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${futuro.suit}`})

[Prompt continua com as 10 seções detalhadas...]`;
};

const ReadingArea: React.FC = () => {
  const { deck, cardBackImage } = useTarotDeck();
  const { shuffleAndPlay } = useBackgroundMusic();
  const [appState, setAppState] = useState<AppState>("PERSONAL_INFO");
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);
  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [premiumPrompt, setPremiumPrompt] = useState("");
  const [isShuffling, setIsShuffling] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Efeito sonoro de embaralhamento
  useEffect(() => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const playShuffleSound = () => {
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
      const frequencies = [200, 300, 400, 250, 350];
      const now = audioContext.currentTime;
      frequencies.forEach((freq, i) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.frequency.value = freq;
        osc.type = 'sawtooth';
        gain.gain.setValueAtTime(0.1, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.2);
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.2);
      });
    };
    (window as any).playShuffleSound = playShuffleSound;
    return () => {
      audioContext.close();
    };
  }, []);

  const handlePersonalInfoSubmit = useCallback((info: PersonalInfo) => {
    setPersonalInfo(info);
    setAppState("SHUFFLING_IDLE");
    shuffleAndPlay();
    showSuccess(`Bem‑vindo(a), ${info.name}! Prepare-se para sua leitura.`);
  }, [shuffleAndPlay]);

  const drawCards = useCallback(async () => {
    if (appState !== "SHUFFLING_IDLE") return;
    try {
      setIsShuffling(true);
      setAppState("DRAWING");
      setRevealedIndices([]);
      setPremiumPrompt("");
      if ((window as any).playShuffleSound) {
        (window as any).playShuffleSound();
      }
      showSuccess("Baralho em movimento. Concentre-se...");
      await new Promise((r) => setTimeout(r, 1500));
      const cards = drawThreeCards(deck);
      setDrawnCards(cards);
      setIsShuffling(false);
      setAppState("REVEALING");
      showSuccess("Três cartas sorteadas! Toque em cada uma para revelar.");
    } catch (e) {
      showError("Erro ao sortear as cartas.");
      setIsShuffling(false);
      setAppState("SHUFFLING_IDLE");
    }
  }, [appState, deck]);

  const revealCard = useCallback((index: number) => {
    if (appState !== "REVEALING" || drawnCards.length === 0 || revealedIndices.includes(index)) return;
    const newRevealed = [...revealedIndices, index];
    setRevealedIndices(newRevealed);
    showSuccess(`Carta revelada: ${drawnCards[index].name}!`);
    if (newRevealed.length === 3 && personalInfo) {
      const prompt = generatePremiumPrompt(personalInfo, drawnCards);
      setPremiumPrompt(prompt);
      setAppState("PROMPT_READY");
      showSuccess("Leitura completa! Seu prompt premium está pronto abaixo.");
    }
  }, [appState, drawnCards, revealedIndices, personalInfo]);

  const resetReading = useCallback(() => {
    setAppState("SHUFFLING_IDLE");
    setDrawnCards([]);
    setRevealedIndices([]);
    setPremiumPrompt("");
  }, []);

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(premiumPrompt);
    showSuccess("Prompt copiado! Cole no ChatGPT ou sua IA favorita.");
  };

  if (appState === "PERSONAL_INFO") {
    return (
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        className="p-4 md:p-8 max-w-4xl mx-auto"
      >
        <PersonalInfoForm onSubmit={handlePersonalInfoSubmit} isLoading={false} />
      </motion.div>
    );
  }

  return (
    <div ref={containerRef} className="p-2 md:p-8 max-w-6xl mx-auto relative">
      <AnimatePresence>
        {isShuffling && <LoadingOracle message="O Oráculo está embaralhando..." subMessage="Sinta a energia das cartas" />}
      </AnimatePresence>

      {appState === "SHUFFLING_IDLE" && (
        <motion.div 
          id="start-screen" 
          className="text-center flex flex-col justify-center min-h-[calc(100vh-100px)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.h2 
            className="text-2xl sm:text-3xl font-serif mb-3 mt-0 pt-8 text-primary"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            O Baralho Cósmico Está em Movimento
          </motion.h2>
          
          <motion.p 
            className="text-base sm:text-lg mb-8 text-muted-foreground"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Concentre‑se na sua pergunta mais profunda.
          </motion.p>

          <motion.img 
            src={ORACLE_IMAGE_URL} 
            alt="Oráculo" 
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover mx-auto mb-6 border-4 border-primary shadow-xl oracle-pulse-animation"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.6, type: "spring" }}
          />

          {/* Área de embaralhamento 3D */}
          <motion.div 
            className="flex justify-center items-center h-64 sm:h-72 mt-8 mb-8 relative perspective-1000 transform-style-3d cursor-pointer"
            onClick={drawCards}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {[...Array(7)].map((_, i) => {
              const offset = i - 3;
              return (
                <motion.div
                  key={i}
                  className="absolute w-[100px] h-[150px] sm:w-[130px] sm:h-[195px] bg-primary rounded-xl border-2 border-primary/60 shuffling-animation-enhanced"
                  style={{
                    transform: `translateX(${offset * 15}px) translateY(${Math.sin(i) * 10}px) translateZ(${i * 5}px) rotateY(${offset * 5}deg) rotateX(${Math.cos(i) * 5}deg)`,
                    zIndex: 10 - Math.abs(offset),
                    backgroundImage: `url(${cardBackImage})`,
                    backgroundSize: "cover",
                    boxShadow: "0 20px 40px rgba(0,0,0,0.4), 0 0 20px rgba(255,215,0,0.3)",
                    animationDelay: `${i * 0.15}s`,
                  }}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + i * 0.1 }}
                />
              );
            })}
            
            {/* Partículas de brilho */}
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={`sparkle-${i}`}
                  className="absolute w-2 h-2 bg-primary rounded-full"
                  animate={{ 
                    scale: [0, 1, 0],
                    opacity: [0, 1, 0],
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.3,
                  }}
                  style={{
                    left: `${20 + i * 15}%`,
                    top: `${30 + (i % 3) * 20}%`,
                  }}
                />
              ))}
            </div>
          </motion.div>

          {personalInfo && (
            <motion.div 
              className="text-center mt-6 mb-6 space-y-1 p-3 border-y border-primary/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              <p className="text-lg font-serif text-primary">{personalInfo.name}</p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                <span>Nascido em: {personalInfo.birthDate?.getFullYear()}</span>
                <span className="mx-2">•</span>
                <span>{personalInfo.birthPlace}</span>
              </p>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 }}
          >
            <Button 
              id="draw-btn" 
              onClick={drawCards} 
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl shadow-primary/25 mt-6 text-base sm:text-lg px-8 py-6 golden-glow"
            >
              <Volume2 className="w-5 h-5 mr-2" />
              Tirar 3 cartas
            </Button>
          </motion.div>
        </motion.div>
      )}

      {/* Área de revelação das cartas */}
      <AnimatePresence>
        {(drawnCards.length > 0 || appState === "REVEALING" || appState === "PROMPT_READY") && appState !== "SHUFFLING_IDLE" && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.h2 
              className="text-2xl sm:text-3xl font-serif font-bold text-center mb-6 text-primary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              O Caminho Revelado
            </motion.h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 justify-items-center gap-6 sm:gap-8 mb-8">
              {["Passado", "Presente", "Futuro"].map((position, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 30, rotateY: -15 }}
                  animate={{ opacity: 1, y: 0, rotateY: 0 }}
                  transition={{ delay: idx * 0.2, duration: 0.5 }}
                >
                  <TarotCard
                    position={position as "Passado" | "Presente" | "Futuro"}
                    card={drawnCards[idx] ?? null}
                    isRevealed={revealedIndices.includes(idx)}
                    onReveal={() => revealCard(idx)}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instrução de revelação */}
      <AnimatePresence>
        {appState === "REVEALING" && revealedIndices.length < 3 && (
          <motion.div 
            className="text-center my-6 p-3 bg-secondary border border-primary/50 rounded-lg shadow-md"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <p className="text-base sm:text-xl font-serif text-primary mb-1">
              ✨ Toque em qualquer carta para revelar seu destino!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prompt Premium */}
      <AnimatePresence>
        {appState === "PROMPT_READY" && premiumPrompt && (
          <motion.div 
            className="mt-8 p-6 bg-card border border-primary/30 rounded-xl shadow-2xl shadow-primary/10"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-6 h-6 text-primary" />
              </motion.div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-primary">
                Seu Prompt Premium está Pronto
              </h3>
            </div>
            
            <p className="text-muted-foreground mb-4 text-sm sm:text-base">
              Copie o texto abaixo e cole no ChatGPT, Claude ou sua IA favorita para receber sua leitura completa.
            </p>
            
            <div className="relative mb-6">
              <Textarea 
                value={premiumPrompt} 
                readOnly 
                className="min-h-[300px] font-mono text-sm bg-secondary/50 border-primary/30 resize-none focus:ring-primary/50"
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                onClick={handleCopyPrompt}
                className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all hover:scale-105"
                size="lg"
              >
                <ScrollText className="w-4 h-4 mr-2" />
                Copiar Prompt
              </Button>
              
              <Button 
                onClick={resetReading}
                variant="outline"
                className="border-primary/50 text-primary hover:bg-secondary transition-all hover:scale-105"
                size="lg"
              >
                <RefreshCcw className="w-4 h-4 mr-2" />
                Nova Leitura
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ReadingArea;