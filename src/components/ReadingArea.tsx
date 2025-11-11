import React, { useState, useCallback, useEffect } from 'react';
import { Card } from '@/data/tarotDeck';
import { drawThreeCards, shuffle } from '@/utils/tarotLogic';
import { generateInterpretation, generateSpeech } from '@/utils/api';
import TarotCard from './TarotCard';
import PersonalInfoForm from './PersonalInfoForm';
import { Button } from '@/components/ui/button';
import { Loader2, Volume2, RotateCcw, Shuffle } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { cn } from '@/lib/utils';
import { useTarotDeck } from '@/hooks/use-tarot-deck'; // Importando o hook

type AppState = 'PERSONAL_INFO' | 'IDLE' | 'SHUFFLING' | 'DRAWING' | 'REVEALING' | 'WAITING_FOR_AI' | 'TYPING' | 'READING_COMPLETE';

interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  birthHour: number;
  birthMinute: number;
  birthPlace: string;
  gender: 'masculine' | 'feminine';
  zodiacSign: string;
  moonSign: string;
  ascendant: string;
}

const ReadingArea: React.FC = () => {
  const { deck } = useTarotDeck(); // Usando o baralho do contexto
  const [appState, setAppState] = useState<AppState>('PERSONAL_INFO');
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);
  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [interpretationText, setInterpretationText] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  // Efeito de Digitação da Interpretação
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
          // Geração de Áudio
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
      }, 30);

      return () => clearInterval(typingInterval);
    }
  }, [appState, interpretationText]);

  // Submissão do formulário de informações pessoais
  const handlePersonalInfoSubmit = (info: PersonalInfo) => {
    console.log('DEBUG: Submitando info pessoal:', info);
    setPersonalInfo(info);
    setAppState('IDLE');
    showSuccess(`Bem-vindo(a), ${info.name}! Seu mapa astral foi calculado.`);
  };

  // Embaralhar Deck COM ANIMAÇÃO
  const shuffleDeck = useCallback(async () => {
    console.log('DEBUG: shuffleDeck called, current state:', appState);
    
    if (appState !== 'IDLE' && appState !== 'READING_COMPLETE') {
      console.log('DEBUG: State not IDLE/COMPLETE, aborting shuffle');
      return;
    }

    try {
      console.log('DEBUG: Starting shuffle process');
      setAppState('SHUFFLING');
      setDrawnCards([]); // Limpa as cartas para mostrar a animação de embaralhamento
      showSuccess("Embaralhando o baralho misticamente...");
      
      // Animação de shuffle - 2 segundos
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // O deck é gerenciado pelo contexto, mas a lógica de embaralhamento usa o array atual
      shuffle(deck); // Apenas para simular o embaralhamento, o resultado não é salvo aqui
      
      setAppState('IDLE');
      showSuccess("Baralho pronto para a leitura! Clique em 'Revelar o Destino'.");
      console.log('DEBUG: Shuffle completed successfully');
    } catch (error) {
      console.error('DEBUG: Error in shuffle:', error);
      showError("Erro ao embaralhar o baralho.");
      setAppState('IDLE');
    }
  }, [appState, deck]);

  // Sortear Cartas
  const drawCards = useCallback(async () => {
    console.log('DEBUG: drawCards called, current state:', appState);
    
    if (appState !== 'IDLE') {
      console.log('DEBUG: State not IDLE, aborting draw');
      return;
    }

    try {
      console.log('DEBUG: Starting draw process');
      setAppState('DRAWING');
      setInterpretationText('');
      setDisplayedText('');
      setRevealedIndices([]);
      setAudioUrl(null);
      if (audioElement) {
        audioElement.pause();
        setAudioElement(null);
      }

      // Simular o sorteio das cartas
      showSuccess("Escolhendo suas três cartas do destino...");
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Sorteia cartas do deck atualizado do contexto
      const cards = drawThreeCards(deck);
      console.log('DEBUG: Cards drawn:', cards.length, cards.map(c => c.name));
      setDrawnCards(cards);
      setAppState('IDLE'); // Volta para IDLE para permitir revelação manual
      showSuccess("Três cartas reveladas! Toque em cada uma para descobrir seu destino.");
      console.log('DEBUG: Draw completed successfully');
    } catch (error) {
      console.error('DEBUG: Error in draw:', error);
      showError("Erro ao sortear as cartas.");
      setAppState('IDLE');
    }
  }, [appState, deck, audioElement]);

  // Revelar Carta Específica
  const revealCard = useCallback((index: number) => {
    console.log('DEBUG: revealCard called for index:', index, 'current state:', appState);
    console.log('DEBUG: drawnCards:', drawnCards.length, 'revealedIndices:', revealedIndices);
    
    if (appState !== 'IDLE' || drawnCards.length === 0) {
      console.log('DEBUG: Cannot reveal - appState is not IDLE or no cards drawn, current:', appState);
      return;
    }
    
    if (!drawnCards[index]) {
      console.log('DEBUG: Cannot reveal - no card at index', index, 'drawnCards length:', drawnCards.length);
      return;
    }
    
    if (revealedIndices.includes(index)) {
      console.log('DEBUG: Cannot reveal - card already revealed at index:', index);
      return;
    }
    
    try {
      console.log('DEBUG: Revealing card:', drawnCards[index].name);
      // Revelar a carta específica
      const newRevealedIndices = [...revealedIndices, index];
      console.log('DEBUG: New revealed indices:', newRevealedIndices);
      setRevealedIndices(newRevealedIndices);
      
      showSuccess(`Carta revelada: ${drawnCards[index].name}!`);
      
      // Se todas as cartas foram reveladas, iniciar interpretação da IA
      if (newRevealedIndices.length === 3) {
        console.log('DEBUG: All cards revealed, starting AI interpretation');
        setAppState('WAITING_FOR_AI');
        generateInterpretation(drawnCards, personalInfo)
          .then(text => {
            console.log('DEBUG: AI interpretation received:', text.length, 'characters');
            setInterpretationText(text);
            setAppState('TYPING');
          })
          .catch(error => {
            console.error("DEBUG: Error in AI reading:", error);
            showError("O oráculo está momentaneamente indisponível. Tente novamente.");
            setAppState('IDLE');
          });
      }
    } catch (error) {
      console.error('DEBUG: Error in revealCard:', error);
      showError("Erro ao revelar a carta.");
    }
  }, [appState, drawnCards, revealedIndices, personalInfo]);

  // Reset da Leitura
  const resetReading = useCallback(() => {
    console.log('DEBUG: resetReading called');
    setAppState('IDLE');
    setDrawnCards([]);
    setRevealedIndices([]);
    setInterpretationText('');
    setDisplayedText('');
    setAudioUrl(null);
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

  // Renderização baseada no estado
  if (appState === 'PERSONAL_INFO') {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif mb-4 text-primary">Oráculo de Tarô Digital</h1>
          <p className="text-lg text-muted-foreground">
            Bem-vindo ao seu consultório místico. Para uma leitura personalizada completa, precisamos de suas informações astrológicas precisas.
          </p>
        </div>
        <PersonalInfoForm 
          onSubmit={handlePersonalInfoSubmit}
          isLoading={false}
        />
      </div>
    );
  }

  // Lógica de estado corrigida
  const isShuffling = appState === 'SHUFFLING';
  const isWaitingForAI = appState === 'WAITING_FOR_AI';
  const isComplete = appState === 'READING_COMPLETE';
  const isAudioReady = isComplete && audioUrl && audioElement;
  const hasDrawnCards = drawnCards.length > 0;
  
  // A área de leitura está ativa se não estivermos na tela inicial (IDLE sem cartas)
  const isReadingAreaVisible = appState !== 'IDLE' || hasDrawnCards || isShuffling;
  const isStartScreenVisible = appState === 'IDLE' && !hasDrawnCards && !isShuffling;


  console.log('DEBUG: Current render state:', {
    appState,
    isReadingAreaVisible,
    hasDrawnCards,
    revealedIndices,
    deckLength: deck.length,
    drawnCardsLength: drawnCards.length,
    drawnCardsNames: drawnCards.map(c => c?.name)
  });

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      {/* Saudação personalizada com mapa astral */}
      {personalInfo && (
        <div className="text-center mb-6 space-y-2">
          <p className="text-lg text-muted-foreground">
            <strong>{personalInfo.name}</strong> • 
            <span className="ml-2">☀️ Sol: {personalInfo.zodiacSign}</span>
            <span className="ml-2">🌙 Lua: {personalInfo.moonSign}</span>
            <span className="ml-2">⬆️ Asc: {personalInfo.ascendant}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Nascido em {personalInfo.birthPlace} às {personalInfo.birthHour.toString().padStart(2, '0')}:{personalInfo.birthMinute.toString().padStart(2, '0')}
          </p>
        </div>
      )}

      {/* Tela inicial */}
      <div 
        id="start-screen" 
        className={cn("text-center transition-opacity duration-500", isStartScreenVisible ? "opacity-100" : "opacity-0 hidden")}
      >
        <h2 className="text-2xl font-serif mb-4 text-primary">Sua Leitura de Tarô Personalizada</h2>
        <p className="text-lg mb-8 text-muted-foreground">
          Com base no seu mapa astral, concentre-se em sua pergunta e deixe que o universo guie suas cartas.
        </p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Button 
            id="shuffle-btn"
            onClick={shuffleDeck} 
            size="lg" 
            variant="outline"
            disabled={isShuffling || appState === 'DRAWING' || isWaitingForAI || isComplete}
            className={cn(isShuffling && "animate-pulse")}
          >
            <Shuffle className={cn("w-4 h-4 mr-2", isShuffling && "animate-spin")} />
            {isShuffling ? 'Embaralhando...' : 'Embaralhar Baralho'}
          </Button>
          <Button 
            id="draw-btn"
            onClick={drawCards} 
            size="lg" 
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl"
            disabled={isShuffling || appState === 'DRAWING' || isWaitingForAI || isComplete}
          >
            Revelar o Destino
          </Button>
        </div>
      </div>

      {/* Área de leitura */}
      <div 
        id="reading-area" 
        className={cn("transition-opacity duration-500", isReadingAreaVisible ? "opacity-100" : "opacity-0 hidden")}
      >
        {/* Animação de Embaralhamento */}
        {isShuffling && (
          <div className="flex justify-center items-center h-64 my-10">
            <div className="shuffling-animation w-[150px] h-[225px] bg-primary rounded-lg shadow-2xl flex items-center justify-center">
              <Shuffle className="w-12 h-12 text-primary-foreground" />
            </div>
          </div>
        )}

        {/* Cartas Sorteadas */}
        {hasDrawnCards && !isShuffling && (
          <>
            <h2 className="text-2xl font-bold text-center mb-8 text-primary">Suas Três Cartas do Destino</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 justify-items-center gap-8 mb-10">
              {['Passado', 'Presente', 'Futuro'].map((position, index) => (
                <TarotCard
                  key={index}
                  position={position as 'Passado' | 'Presente' | 'Futuro'}
                  card={drawnCards[index] || null}
                  isRevealed={revealedIndices.includes(index)}
                  onReveal={() => revealCard(index)}
                />
              ))}
            </div>
          </>
        )}

        {/* Loading da IA */}
        {isWaitingForAI && (
          <div id="ai-loading" className="text-center my-8 p-6 bg-secondary rounded-lg shadow-inner">
            <Loader2 className="w-8 h-8 animate-spin inline-block mr-3 text-primary" />
            <span className="text-lg font-medium text-secondary-foreground">O oráculo está interpretando suas cartas conforme seu mapa astral...</span>
          </div>
        )}

        {/* Interpretação */}
        {(displayedText.length > 0 || isComplete) && (
          <div className="mt-10 p-6 bg-card border rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-primary">A Mensagem do Oráculo:</h3>
            <p id="interpretation" className="interpretation whitespace-pre-wrap text-card-foreground leading-relaxed min-h-16">
              {displayedText}
            </p>
            
            <div className="flex justify-end space-x-4 mt-6 flex-wrap gap-2">
              <Button
                id="play-audio-btn"
                onClick={handlePlayAudio}
                disabled={!isAudioReady}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Volume2 className="w-4 h-4 mr-2" />
                Ouvir Interpretação
              </Button>
              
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

        {/* Instruções quando cartas estão sorteadas mas não reveladas */}
        {hasDrawnCards && revealedIndices.length === 0 && !isShuffling && (
          <div className="text-center my-8 p-4 bg-blue-50 rounded-lg border">
            <p className="text-lg text-blue-800 mb-2">🎴 Toque em cada carta para revelar seu destino!</p>
            <p className="text-sm text-blue-600">Comece pela esquerda: Passado → Presente → Futuro</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReadingArea;