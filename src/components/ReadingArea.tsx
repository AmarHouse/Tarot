import React, { useState, useCallback, useEffect } from 'react';
import { Card } from '@/data/tarotDeck';
import { drawThreeCards, shuffle } from '@/utils/tarotLogic';
import { generateInterpretation, generateSpeech } from '@/utils/api';
import TarotCard from './TarotCard';
import { Button } from '@/components/ui/button';
import { Loader2, Volume2, RotateCcw, Shuffle } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { cn } from '@/lib/utils';

type AppState = 'IDLE' | 'SHUFFLING' | 'DRAWING' | 'REVEALING' | 'WAITING_FOR_AI' | 'TYPING' | 'READING_COMPLETE';

const ReadingArea: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('IDLE');
  const [deck, setDeck] = useState<Card[]>([]); // Baralho atual (pode ser embaralhado)
  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [currentRevealIndex, setCurrentRevealIndex] = useState(0);
  const [interpretationText, setInterpretationText] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  // 5.4. Exibição da Interpretação: Efeito de Digitação
  useEffect(() => {
    if (appState === 'TYPING' && interpretationText.length > 0) {
      let index = 0;
      setDisplayedText('');
      
      const typingInterval = setInterval(() => {
        if (index < interpretationText.length) {
          setDisplayedText(prev => prev + interpretationText[index]);
          index++;
        } else {
          clearInterval(typingInterval);
          setAppState('READING_COMPLETE');
          // 5.5. Geração de Áudio
          generateSpeech(interpretationText)
            .then(url => {
              setAudioUrl(url);
              const audio = new Audio(url);
              setAudioElement(audio);
              showSuccess("Áudio pronto para reprodução!");
            })
            .catch(error => {
              console.error("Erro ao gerar áudio:", error);
              showError("Falha ao gerar áudio.");
            });
        }
      }, 30); // 30ms por caractere para o efeito de digitação

      return () => clearInterval(typingInterval);
    }
  }, [appState, interpretationText]);

  // 5.2. Fluxo Principal: Embaralhar
  const shuffleDeck = useCallback(() => {
    if (appState === 'IDLE') {
      setAppState('SHUFFLING');
      setDeck(shuffle(deck.length > 0 ? deck : [])); // Embaralha o deck atual ou cria um novo
      setAppState('IDLE');
      showSuccess("Baralho embaralhado!");
    }
  }, [appState, deck]);

  // 5.2. Fluxo Principal: Sortear
  const drawCards = useCallback(async () => {
    if (appState !== 'IDLE' && appState !== 'READING_COMPLETE') return;

    // 2. Atualizar Estado e UI
    setAppState('DRAWING');
    setInterpretationText('');
    setDisplayedText('');
    setRevealedIndices([]);
    setCurrentRevealIndex(0);
    setAudioUrl(null);
    if (audioElement) {
      audioElement.pause();
      setAudioElement(null);
    }

    // 3. Sortear (o embaralhamento já foi feito)
    const cards = drawThreeCards(); // drawThreeCards já embaralha
    setDrawnCards(cards);

    // 4. Revelar Cartas UMA A UMA
    setAppState('REVEALING');
    for (let i = 0; i < cards.length; i++) {
      setCurrentRevealIndex(i);
      await new Promise(resolve => setTimeout(resolve, 800)); // Delay mais longo para cada carta
      setRevealedIndices(prev => [...prev, i]);
      await new Promise(resolve => setTimeout(resolve, 600)); // Pausa entre as revelações
    }

    // 5. Chamar IA
    await new Promise(resolve => setTimeout(resolve, 500)); // Pequeno delay após a última carta
    setAppState('WAITING_FOR_AI');

    try {
      const text = await generateInterpretation(cards);
      setInterpretationText(text);
      setAppState('TYPING');
    } catch (error) {
      console.error("Erro na leitura da IA:", error);
      showError("O oráculo está momentaneamente indisponível. Tente novamente.");
      setAppState('IDLE');
    }
  }, [appState, audioElement]);

  // 5.6. Reset da Leitura
  const resetReading = useCallback(() => {
    setAppState('IDLE');
    setDrawnCards([]);
    setRevealedIndices([]);
    setInterpretationText('');
    setDisplayedText('');
    setAudioUrl(null);
    setCurrentRevealIndex(0);
    if (audioElement) {
      audioElement.pause();
      setAudioElement(null);
    }
  }, [audioElement]);

  const handlePlayAudio = () => {
    if (audioElement) {
      audioElement.play();
    }
  };

  const isShuffling = appState === 'SHUFFLING';
  const isDrawing = appState === 'DRAWING';
  const isRevealing = appState === 'REVEALING';
  const isWaitingForAI = appState === 'WAITING_FOR_AI';
  const isComplete = appState === 'READING_COMPLETE';
  const isAudioReady = isComplete && audioUrl && audioElement;

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      {/* #start-screen */}
      <div 
        id="start-screen" 
        className={cn("text-center transition-opacity duration-500", isDrawing || isRevealing || isWaitingForAI || isComplete ? "opacity-0 hidden" : "opacity-100")}
      >
        <h1 className="text-4xl font-serif mb-6 text-primary">Oráculo de Tarô Digital</h1>
        <p className="text-lg mb-8 text-muted-foreground">
          Concentre-se em sua pergunta. Você pode embaralhar quantas vezes quiser para randomizar o baralho, depois o oráculo sorteará três cartas: Passado, Presente e Futuro.
        </p>
        <div className="flex justify-center gap-4">
          <Button 
            id="shuffle-btn"
            onClick={shuffleDeck} 
            size="lg" 
            variant="outline"
            disabled={isShuffling}
          >
            <Shuffle className="w-4 h-4 mr-2" />
            {isShuffling ? 'Embaralhando...' : 'Embaralhar'}
          </Button>
          <Button 
            id="draw-btn"
            onClick={drawCards} 
            size="lg" 
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl"
            disabled={isDrawing || isShuffling}
          >
            {isDrawing ? 'Sorteando...' : 'Sortear as Cartas'}
          </Button>
        </div>
      </div>

      {/* #reading-area */}
      <div 
        id="reading-area" 
        className={cn("transition-opacity duration-500", !isDrawing && !isRevealing && !isWaitingForAI && !isComplete ? "opacity-0 hidden" : "opacity-100")}
      >
        <h2 className="text-2xl font-bold text-center mb-8 text-primary">Sua Leitura de Três Cartas</h2>
        
        {/* Cartas */}
        <div className="flex justify-around gap-4 mb-10 flex-wrap">
          {['Passado', 'Presente', 'Futuro'].map((position, index) => (
            <TarotCard
              key={index}
              position={position as 'Passado' | 'Presente' | 'Futuro'}
              card={drawnCards[index] || null}
              isRevealed={revealedIndices.includes(index)}
              isCurrentlyRevealing={isRevealing && currentRevealIndex === index}
            />
          ))}
        </div>

        {/* #ai-loading */}
        {isWaitingForAI && (
          <div id="ai-loading" className="text-center my-8 p-4 bg-secondary rounded-lg shadow-inner">
            <Loader2 className="w-6 h-6 animate-spin inline-block mr-2 text-primary" />
            <span className="text-lg font-medium text-secondary-foreground">O oráculo está interpretando as cartas...</span>
          </div>
        )}

        {/* Interpretação */}
        {(displayedText.length > 0 || isComplete) && (
          <div className="mt-10 p-6 bg-card border rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-primary">A Mensagem do Oráculo:</h3>
            <p id="interpretation" className="interpretation whitespace-pre-wrap text-card-foreground leading-relaxed min-h-16">
              {displayedText}
            </p>
            
            <div className="flex justify-end space-x-4 mt-6">
              {/* #play-audio-btn */}
              <Button
                id="play-audio-btn"
                onClick={handlePlayAudio}
                disabled={!isAudioReady}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Volume2 className="w-4 h-4 mr-2" />
                Ouvir Interpretação
              </Button>
              
              {/* #reset-btn */}
              <Button
                id="reset-btn"
                onClick={resetReading}
                variant="outline"
                disabled={appState !== 'READING_COMPLETE'}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Nova Leitura
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReadingArea;