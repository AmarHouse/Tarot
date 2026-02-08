import React, { useState, useCallback } from "react";
import { Card } from "@/data/tarotDeck";
import { drawThreeCards } from "@/utils/tarotLogic";
import { showSuccess, showError } from "@/utils/toast";
import TarotCard from "./TarotCard";
import PersonalInfoForm, { PersonalInfo } from "./PersonalInfoForm";
import { Button } from "@/components/ui/button";
import { Copy, RefreshCcw, Sparkles } from "lucide-react";
import { useTarotDeck } from "@/hooks/use-tarot-deck";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";
import { Textarea } from "@/components/ui/textarea";

type AppState = "PERSONAL_INFO" | "SHUFFLING_IDLE" | "DRAWING" | "REVEALING" | "PROMPT_READY";

const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

// Função para gerar o prompt premium (sem cálculos automáticos)
const generatePremiumPrompt = (
  personalInfo: PersonalInfo | null,
  drawnCards: Card[]
): string => {
  if (!personalInfo || drawnCards.length !== 3) return "";
  
  const [passado, presente, futuro] = drawnCards;
  const birthDate = personalInfo.birthDate;

  return `Você é um Oráculo de Tarô e Astrólogo Mestre com décadas de experiência em interpretação arquetípica e análise astrológica profunda. Sua missão é fornecer uma leitura transformadora, mística e empoderadora.

CONTEXTO DO CONSULENTE (para análise astrológica e contextual):
• Nome: ${personalInfo.name}
• Data de Nascimento: ${birthDate ? birthDate.toLocaleDateString('pt-BR') : 'Não informada'}
• Local de Nascimento: ${personalInfo.birthPlace || 'Não informado'}
• Gênero: ${personalInfo.gender === 'masculine' ? 'Masculino' : 'Feminino'} (apenas referência, analise a energia independentemente)

CARTAS REVELADAS NA TIRAGEM DE TRÊS CARTAS:
🃏 Passado (Raiz/Karma): ${passado.name} (${passado.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${passado.suit}`})
🃏 Presente (Desafio/Oportunidade): ${presente.name} (${presente.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${presente.suit}`})
🃏 Futuro (Potencial/Tendência): ${futuro.name} (${futuro.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${futuro.suit}`})

TAREFAS DA IA:
1. Analise o contexto astrológico completo (Signo Solar, Lua, Ascendente e posições planetárias) baseado na data e local de nascimento fornecidos.
2. Interprete as três cartas considerando o contexto astrológico do consulente.
3. Forneça uma leitura em 7 partes:
   - ABERTURA ORACULAR: Invocação mística personalizada
   - ANÁLISE DO PASSADO: ${passado.name} como energia fundacional e kármica
   - O DESAFIO DO PRESENTE: ${presente.name} revelando o momento atual e sombras
   - O POTENCIAL DO FUTURO: ${futuro.name} como tendência energética navegável
   - SÍNTESE DAS TRÊS CARTAS: Arco de transformação Passado-Presente-Futuro
   - CONSELHO PRÁTICO: 3 ações concretas para alinhamento
   - ENCERRAMENTO E BÊNÇÃO: Afirmação poderosa personalizada

IMPORTANTE: Mantenha o tom empoderador, místico e respeitoso. Evite fatalismos - enfatize o livre-arbítrio. Use linguagem poética mas clara, em português do Brasil.`;
};

const ReadingArea: React.FC = () => {
  const { deck, cardBackImage } = useTarotDeck();
  const { shuffleAndPlay } = useBackgroundMusic();
  
  const [appState, setAppState] = useState<AppState>("PERSONAL_INFO");
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);
  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [premiumPrompt, setPremiumPrompt] = useState("");

  const handlePersonalInfoSubmit = useCallback(
    (info: PersonalInfo) => {
      setPersonalInfo(info);
      setAppState("SHUFFLING_IDLE");
      shuffleAndPlay();
      showSuccess(`Bem‑vindo(a), ${info.name}! Prepare-se para sua leitura.`);
    },
    [shuffleAndPlay]
  );

  const drawCards = useCallback(async () => {
    if (appState !== "SHUFFLING_IDLE") return;
    try {
      setAppState("DRAWING");
      setRevealedIndices([]);
      setPremiumPrompt("");
      showSuccess("Baralho em movimento. Concentre-se...");
      await new Promise((r) => setTimeout(r, 1000));
      const cards = drawThreeCards(deck);
      setDrawnCards(cards);
      setAppState("REVEALING");
      showSuccess("Três cartas sorteadas! Toque em cada uma para revelar.");
    } catch (e) {
      showError("Erro ao sortear as cartas.");
      setAppState("SHUFFLING_IDLE");
    }
  }, [appState, deck]);

  const revealCard = useCallback(
    (index: number) => {
      if (appState !== "REVEALING" || drawnCards.length === 0 || revealedIndices.includes(index)) return;
      
      const newRevealed = [...revealedIndices, index];
      setRevealedIndices(newRevealed);
      showSuccess(`Carta revelada: ${drawnCards[index].name}!`);

      // Se revelou todas as 3 cartas, gera o prompt premium
      if (newRevealed.length === 3 && personalInfo) {
        const prompt = generatePremiumPrompt(personalInfo, drawnCards);
        setPremiumPrompt(prompt);
        setAppState("PROMPT_READY");
        showSuccess("Leitura completa! Seu prompt premium está pronto abaixo.");
      }
    },
    [appState, drawnCards, revealedIndices, personalInfo]
  );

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

  const isShufflingIdle = appState === "SHUFFLING_IDLE";
  const isRevealing = appState === "REVEALING";
  const isPromptReady = appState === "PROMPT_READY";

  if (appState === "PERSONAL_INFO") {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <PersonalInfoForm onSubmit={handlePersonalInfoSubmit} isLoading={false} />
      </div>
    );
  }

  return (
    <div className="p-2 md:p-8 max-w-6xl mx-auto">
      {/* Tela de Embaralhamento */}
      {isShufflingIdle && (
        <div id="start-screen" className="text-center transition-opacity duration-500 flex flex-col justify-center min-h-[calc(100vh-100px)]">
          <h2 className="text-2xl sm:text-3xl font-serif mb-3 mt-0 pt-8 text-primary">
            O Baralho Cósmico Está em Movimento
          </h2>
          <p className="text-base sm:text-lg mb-8 text-muted-foreground">
            Concentre‑se na sua pergunta mais profunda.
          </p>
          <img src={ORACLE_IMAGE_URL} alt="Oráculo" className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover mx-auto mb-6 border-4 border-primary shadow-xl oracle-pulse-animation" />
          
          <div className="flex justify-center items-center h-56 sm:h-64 mt-8 mb-8 relative perspective-1000 transform-style-3d cursor-pointer" onClick={drawCards}>
            {[...Array(5)].map((_, i) => {
              const style = {
                '--tw-translate-x': `${i * 2 - 4}px`,
                '--tw-translate-y': `${i * 2 - 4}px`,
                '--tw-rotate': `${i * 1 - 2}deg`,
                zIndex: 5 - i,
                animationDelay: `${i * -0.4}s`,
                animationDirection: i % 2 === 0 ? 'alternate' : 'alternate-reverse',
                backgroundImage: `url(${cardBackImage})`,
                backgroundSize: "cover",
              } as React.CSSProperties;
              return (
                <div key={i} className="absolute w-[120px] h-[180px] sm:w-[150px] sm:h-[225px] bg-primary rounded-lg shadow-2xl border-2 border-primary/50 shuffling-animation" style={style} />
              );
            })}
          </div>
          
          {personalInfo && (
            <div className="text-center mt-6 mb-6 space-y-1 p-3 border-y border-primary/20">
              <p className="text-lg font-serif text-primary">{personalInfo.name}</p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                <span>Nascido em: {personalInfo.birthDate?.getFullYear()}</span>
              </p>
            </div>
          )}
          
          <Button id="draw-btn" onClick={drawCards} size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl mt-6 text-base sm:text-lg px-6 py-5">
            Tirar 3 cartas
          </Button>
        </div>
      )}

      {/* Área de Cartas Reveladas - SEMPRE VISÍVEL quando houver cartas */}
      {(drawnCards.length > 0 || isRevealing || isPromptReady) && !isShufflingIdle && (
        <>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-center mb-6 text-primary">
            O Caminho Revelado
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 justify-items-center gap-6 sm:gap-8 mb-8">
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

      {/* Instrução quando cartas estão sendo reveladas */}
      {isRevealing && revealedIndices.length < 3 && (
        <div className="text-center my-6 p-3 bg-secondary border border-primary/50 rounded-lg shadow-md">
          <p className="text-base sm:text-xl font-serif text-primary mb-1">
            ✨ Toque em qualquer carta para revelar seu destino!
          </p>
        </div>
      )}

      {/* CAIXA DO PROMPT PREMIUM - ABAIXO DAS CARTAS */}
      {isPromptReady && premiumPrompt && (
        <div className="mt-8 p-6 bg-card border border-primary/30 rounded-xl shadow-2xl">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-primary" />
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-primary">
              Seu Prompt Premium está Pronto
            </h3>
          </div>
          
          <p className="text-muted-foreground mb-4 text-sm sm:text-base">
            Copie o texto abaixo e cole no ChatGPT, Claude ou sua IA favorita para receber sua leitura completa e detalhada.
          </p>

          <div className="relative mb-6">
            <Textarea 
              value={premiumPrompt} 
              readOnly 
              className="min-h-[300px] font-mono text-sm bg-secondary/50 border-primary/30 resize-none" 
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button 
              onClick={handleCopyPrompt} 
              className="bg-primary text-primary-foreground hover:bg-primary/90" 
              size="lg"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copiar Prompt
            </Button>
            <Button 
              onClick={resetReading} 
              variant="outline" 
              className="border-primary/50 text-primary hover:bg-secondary" 
              size="lg"
            >
              <RefreshCcw className="w-4 h-4 mr-2" />
              Nova Leitura
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground mt-4">
            Dica: Após colar no ChatGPT, aguarde a resposta completa para uma experiência mais imersiva.
          </p>
        </div>
      )}
    </div>
  );
};

export default ReadingArea;