import React, { useState, useCallback, useRef, useEffect } from "react";
import { Card } from "@/data/tarotDeck";
import { drawThreeCards } from "@/utils/tarotLogic";
import { showSuccess, showError } from "@/utils/toast";
import TarotCard from "./TarotCard";
import PersonalInfoForm, { PersonalInfo } from "./PersonalInfoForm";
import { Button } from "@/components/ui/button";
import { Copy, RefreshCcw, Sparkles, Volume2 } from "lucide-react";
import { useTarotDeck } from "@/hooks/use-tarot-deck";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";
import { Textarea } from "@/components/ui/textarea";

type AppState = "PERSONAL_INFO" | "SHUFFLING_IDLE" | "DRAWING" | "REVEALING" | "PROMPT_READY";

const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

// Função para gerar o prompt premium aprimorado
const generatePremiumPrompt = (
  personalInfo: PersonalInfo | null,
  drawnCards: Card[]
): string => {
  if (!personalInfo || drawnCards.length !== 3) return "";
  const [passado, presente, futuro] = drawnCards;
  const birthDate = personalInfo.birthDate;

  return `Você é um Oráculo de Tarô e Astrólogo Mestre com décadas de experiência em interpretação arquetípica, psicologia junguiana e astrologia tropical de precisão. Sua missão é fornecer uma leitura transformadora, empoderadora e clinicamente relevante.

CONTEXTO DO CONSULENTE (Dados para Mapa Astral e Análise de Hemisfério):
• Nome: ${personalInfo.name}
• Data de Nascimento: ${birthDate ? birthDate.toLocaleDateString('pt-BR') : 'Não informada'}
• Horário: Desconhecido (calcule para as 12:00 do local de nascimento como referência)
• Local de Nascimento: ${personalInfo.birthPlace || 'Não informado'}
• Gênero: ${personalInfo.gender === 'masculine' ? 'Masculino' : 'Feminino'}
• Hemisfério: Analise o hemisfério terrestre (Norte/Sul) baseado no local de nascimento fornecido. Isso é CRÍTICO para determinar a posição correta das casas astrológicas e o signo ascendente.

CARTAS REVELADAS NA TIRAGEM DE TRÊS CARTAS:
🃏 Passado (Raiz/Karma): ${passado.name} (${passado.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${passado.suit}`})
🃏 Presente (Desafio/Oportunidade): ${presente.name} (${presente.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${presente.suit}`})
🃏 Futuro (Potencial/Tendência): ${futuro.name} (${futuro.arcana === 'Maior' ? 'Arcano Maior' : `Arcano Menor - ${futuro.suit}`})

INSTRUÇÕES PARA LEITURA DE EXCELÊNCIA:

1. CÁLCULO ASTRAL PRECISO (Considerando Hemisfério):
   - Determine o Signo Solar baseado na data fornecida.
   - Calcule o Ascendente considerando o HEMISFÉRIO (Norte/Sul) do local de nascimento. Se for Hemisfério Sul, inverta a lógica de cálculo das casas.
   - Identifique a posição da Lua e planetas principais (Mercúrio, Vênus, Marte, Júpiter, Saturno).
   - Anote os aspectos principais (conjunções, quadraturas, trígonos) que afetam o consulente.

2. ABERTURA ORACULAR PERSONALIZADA:
   Crie uma invocação mística que mencione o nome do consulente, seu signo solar calculado e o ascendente, estabelecendo conexão com as energias universais.

3. ANÁLISE DO PASSADO (Carta: ${passado.name}):
   Interprete esta carta como energia fundacional kármica. Conecte com:
   - Padrões familiares e heranças emocionais
   - Lições de vidas passadas (se aplicável à sua linha de pensamento)
   - Como o signo solar e a posição da Lua no momento do nascimento influenciaram esta base

4. O DESAFIO DO PRESENTE (Carta: ${presente.name}):
   Analise o momento atual considerando:
   - Transitões planetárias atuais afetando o mapa natal
   - Sombras e inconsciente coletivo
   - Oportunidades de crescimento pessoal
   - Como o ascendente está sendo desafiado ou fortalecido agora

5. O POTENCIAL DO FUTURO (Carta: ${futuro.name}):
   Revele tendências energéticas considerando:
   - Projeções astrológicas para os próximos 6-12 meses
   - Retornos e ciclos planetários
   - Como o consulente pode navegar conscientemente estas energias
   - Atenção especial ao hemisfério sul/norte para direcionamento de energia

6. SÍNTESE DAS TRÊS CARTAS + MAPA ASTRAL:
   Conecte Passado-Presente-Futuro com as posições astrológicas calculadas. Mostre o arco de transformação e como as energias planetárias suportam ou desafiam este caminho.

7. CONSELHO PRÁTICO E ESPIRITUAL:
   Ofereça 3 ações concretas baseadas em:
   - Qualidades do signo solar do consulente
   - Desafios do ascendente calculado
   - Energias das cartas reveladas
   - Posição atual dos planetas em trânsito

8. ENCERRAMENTO E BÊNÇÃO:
   Finalize com uma afirmação poderosa personalizada, mencionando as energias astrológicas dominantes e a bênção das cartas.

IMPORTANTE: 
- Seja preciso nos cálculos astrológicos considerando o HEMISFÉRIO do local de nascimento.
- Evite fatalismos - enfatize o livre-arbítrio e o autoconhecimento.
- Use linguagem poética mas clara, em português do Brasil.
- A leitura deve ter entre 800-1200 palavras para profundidade adequada.`;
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
  
  // Ref para áudio de embaralhamento
  const shuffleAudioRef = useRef<HTMLAudioElement | null>(null);

  // Inicializar áudio de embaralhamento
  useEffect(() => {
    // Criar som de embaralhamento sintético ou carregar arquivo
    // Por enquanto, vamos criar um oscilador simples para o som
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    const playShuffleSound = () => {
      if (audioContext.state === 'suspended') {
        audioContext.resume();
      }
      
      // Criar múltiplos osciladores para simular som de cartas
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

    // Expor função global para uso
    (window as any).playShuffleSound = playShuffleSound;
    
    return () => {
      audioContext.close();
    };
  }, []);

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
      setIsShuffling(true);
      setAppState("DRAWING");
      setRevealedIndices([]);
      setPremiumPrompt("");
      
      // Tocar som de embaralhamento
      if ((window as any).playShuffleSound) {
        (window as any).playShuffleSound();
      }
      
      showSuccess("Baralho em movimento. Concentre-se...");
      
      // Animação mais longa para dar tempo do som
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

  const revealCard = useCallback(
    (index: number) => {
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
      {/* Tela de Embaralhamento com animação melhorada */}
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

          {/* Animação de Embaralhamento 3D Melhorada */}
          <div 
            className="flex justify-center items-center h-64 sm:h-72 mt-8 mb-8 relative perspective-1000 transform-style-3d cursor-pointer"
            onClick={drawCards}
          >
            {[...Array(7)].map((_, i) => {
              const offset = i - 3;
              const style = {
                transform: `
                  translateX(${offset * 15}px) 
                  translateY(${Math.sin(i) * 10}px) 
                  translateZ(${i * 5}px)
                  rotateY(${offset * 5}deg)
                  rotateX(${Math.cos(i) * 5}deg)
                `,
                zIndex: 10 - Math.abs(offset),
                animationDelay: `${i * 0.15}s`,
                backgroundImage: `url(${cardBackImage})`,
                backgroundSize: "cover",
                boxShadow: "0 20px 40px rgba(0,0,0,0.4), 0 0 20px rgba(255,215,0,0.3)",
              } as React.CSSProperties;
              
              return (
                <div 
                  key={i} 
                  className="absolute w-[100px] h-[150px] sm:w-[130px] sm:h-[195px] bg-primary rounded-xl border-2 border-primary/60 shuffling-animation-enhanced"
                  style={style}
                />
              );
            })}
            
            {/* Efeito de partículas/brilho */}
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <div 
                  key={`sparkle-${i}`}
                  className="absolute w-2 h-2 bg-primary rounded-full animate-ping"
                  style={{
                    left: `${20 + i * 15}%`,
                    top: `${30 + (i % 3) * 20}%`,
                    animationDelay: `${i * 0.3}s`,
                    animationDuration: '2s',
                  }}
                />
              ))}
            </div>
          </div>

          {personalInfo && (
            <div className="text-center mt-6 mb-6 space-y-1 p-3 border-y border-primary/20">
              <p className="text-lg font-serif text-primary">{personalInfo.name}</p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                <span>Nascido em: {personalInfo.birthDate?.getFullYear()}</span>
                <span className="mx-2">•</span>
                <span>{personalInfo.birthPlace}</span>
              </p>
            </div>
          )}

          <Button 
            id="draw-btn" 
            onClick={drawCards} 
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl mt-6 text-base sm:text-lg px-6 py-5"
          >
            <Volume2 className="w-5 h-5 mr-2" />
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
            Copie o texto abaixo e cole no ChatGPT, Claude ou sua IA favorita para receber sua leitura completa com Mapa Astral considerando o hemisfério do seu local de nascimento.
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
            Dica: O prompt inclui instruções para cálculo astrológico preciso considerando o hemisfério do local de nascimento.
          </p>
        </div>
      )}
    </div>
  );
};

export default ReadingArea;