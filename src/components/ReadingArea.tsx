import React, { useState, useCallback, useEffect, useRef, } from "react";
import { Card } from "@/data/tarotDeck";
import { drawThreeCards } from "@/utils/tarotLogic";
import { showSuccess, showError } from "@/utils/toast";
import TarotCard from "./TarotCard";
import PersonalInfoForm, { PersonalInfo } from "./PersonalInfoForm";
import { Button } from "@/components/ui/button";
import { Loader2, Copy, RefreshCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTarotDeck } from "@/hooks/use-tarot-deck";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

type AppState = 
  | "PERSONAL_INFO" 
  | "SHUFFLING_IDLE" 
  | "DRAWING" 
  | "REVEALING" 
  | "PROMPT_READY";

const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

// Função para calcular signo solar (simplificada para o prompt)
const calculateSunSign = (day: number, month: number): string => {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Áries';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Touro';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gêmeos';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Câncer';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leão';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgem';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Libra';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Escorpião';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagitário';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricórnio';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquário';
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Peixes';
  return 'Desconhecido';
};

// Função para gerar o prompt premium
const generatePremiumPrompt = (
  personalInfo: PersonalInfo | null, 
  drawnCards: Card[]
): string => {
  if (!personalInfo || drawnCards.length !== 3) return "";

  const [passado, presente, futuro] = drawnCards;
  const birthDate = personalInfo.birthDate;
  const sunSign = birthDate ? calculateSunSign(birthDate.getDate(), birthDate.getMonth() + 1) : "Não informado";
  
  return `Você é um Oráculo de Tarô e Astrólogo Mestre com décadas de experiência em interpretação arquetípica e análise astrológica profunda. Sua missão é fornecer uma leitura transformadora, mística e empoderadora.

CONTEXTO DO CONSULENTE:
• Nome: ${personalInfo.name}
• Data de Nascimento: ${birthDate ? birthDate.toLocaleDateString('pt-BR') : 'Não informada'}
• Signo Solar: ${sunSign}
• Local de Nascimento: ${personalInfo.birthPlace || 'Não informado'}
• Gênero Energético: ${personalInfo.gender === 'masculine' ? 'Masculino' : 'Feminino'}

CARTAS REVELADAS NA TIRAGEM DE TRÊS CARTAS:
🃏 Passado (Raiz/Karma): ${passado.name} (${passado.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${passado.suit}`})
🃏 Presente (Desafio/Opportunidade): ${presente.name} (${presente.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${presente.suit}`})
🃏 Futuro (Potencial/Tendência): ${futuro.name} (${futuro.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${futuro.suit}`})

INSTRUÇÕES PARA A LEITURA:

1. ABERTURA ORACULAR (1 parágrafo)
Crie uma invocação mística personalizada para ${personalInfo.name}, reconhecendo sua energia como ${sunSign} e preparando o campo para a leitura.

2. ANÁLISE DO PASSADO (1 parágrafo detalhado)
Interprete ${passado.name} como a energia fundacional. O que esta carta revela sobre padrões kármicos, lições anteriores e a base que trouxe ${personalInfo.name} até aqui? Conecte com o contexto astrológico do signo ${sunSign}.

3. O DESAFIO DO PRESENTE (1 parágrafo detalhado)
Analise ${presente.name} como o momento atual. O que está oculto? Quais sombras ou oportunidades emergem? Como esta energia interage com o signo solar ${sunSign}?

4. O POTENCIAL DO FUTURO (1 parágrafo detalhado)
Revele ${futuro.name} como tendência energética. Esta é uma direção, não uma sentença. Como ${personalInfo.name} pode navegar conscientemente esta energia?

5. SÍNTESE DAS TRÊS CARTAS (1 parágrafo)
Conecte Passado-Presente-Futuro em uma narrativa coesa. Qual arco de transformação se desenha?

6. CONSELHO PRÁTICO E ESPIRITUAL (1 parágrafo)
Ofereça 3 ações concretas que ${personalInfo.name} pode implementar imediatamente para alinhar-se com as energias reveladas.

7. ENCERRAMENTO E BÊNÇÃO (1 parágrafo)
Finalize com uma afirmação poderosa e uma bênção personalizada para ${personalInfo.name}.

IMPORTANTE: Mantenha o tom empoderador, místico e profundamente respeitoso. Evite fatalismos - enfatize o livre-arbítrio e o autoconhecimento. Use linguagem poética mas clara, em português do Brasil.`;
};

const ReadingArea: React.FC = () => {
  const { deck, cardBackImage } = useTarotDeck();
  const { shuffleAndPlay } = useBackgroundMusic();

  const [appState, setAppState] = useState<AppState>("PERSONAL_INFO");
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);
  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [premiumPrompt, setPremiumPrompt] = useState("");
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);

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
      if (appState !== "REVEALING" || drawnCards.length === 0 || revealedIndices.includes(index)) 
        return;
      
      const newRevealed = [...revealedIndices, index];
      setRevealedIndices(newRevealed);
      showSuccess(`Carta revelada: ${drawnCards[index].name}!`);

      // Se revelou todas as 3 cartas, gera o prompt premium
      if (newRevealed.length === 3 && personalInfo) {
        const prompt = generatePremiumPrompt(personalInfo, drawnCards);
        setPremiumPrompt(prompt);
        setAppState("PROMPT_READY");
        setIsPromptModalOpen(true);
        showSuccess("Leitura completa! Seu prompt premium está pronto.");
      }
    },
    [appState, drawnCards, revealedIndices, personalInfo]
  );

  const resetReading = useCallback(() => {
    setAppState("SHUFFLING_IDLE");
    setDrawnCards([]);
    setRevealedIndices([]);
    setPremiumPrompt("");
    setIsPromptModalOpen(false);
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
          
          <img 
            src={ORACLE_IMAGE_URL} 
            alt="Oráculo" 
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover mx-auto mb-6 border-4 border-primary shadow-xl oracle-pulse-animation" 
          />

          <div 
            className="flex justify-center items-center h-56 sm:h-64 mt-8 mb-8 relative perspective-1000 transform-style-3d cursor-pointer"
            onClick={drawCards}
          >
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
                <div 
                  key={i} 
                  className="absolute w-[120px] h-[180px] sm:w-[150px] sm:h-[225px] bg-primary rounded-lg shadow-2xl border-2 border-primary/50 shuffling-animation"
                  style={style} 
                />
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
          
          <Button 
            id="draw-btn" 
            onClick={drawCards} 
            size="lg" 
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl mt-6 text-base sm:text-lg px-6 py-5"
          >
            Tirar 3 cartas
          </Button>
        </div>
      )}

      {/* Área de Cartas Reveladas */}
      {(drawnCards.length > 0 || isRevealing || isPromptReady) && !isShufflingIdle && (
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

      {/* Instrução quando cartas estão sendo reveladas */}
      {isRevealing && revealedIndices.length < 3 && (
        <div className="text-center my-6 p-3 bg-secondary border border-primary/50 rounded-lg shadow-md">
          <p className="text-base sm:text-xl font-serif text-primary mb-1">
            ✨ Toque em qualquer carta para revelar seu destino!
          </p>
        </div>
      )}

      {/* Modal do Prompt Premium */}
      <Dialog open={isPromptModalOpen} onOpenChange={setIsPromptModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card border-primary/30">
          <DialogHeader>
            <DialogTitle className="text-2xl font-serif text-primary flex items-center gap-2">
              <Sparkles className="w-6 h-6" />
              Seu Prompt Premium está Pronto
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Copie o texto abaixo e cole no ChatGPT, Claude ou sua IA favorita para receber sua leitura completa e detalhada.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="relative">
              <Textarea 
                value={premiumPrompt}
                readOnly
                className="min-h-[400px] font-mono text-sm bg-secondary/50 border-primary/30 resize-none"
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
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReadingArea;