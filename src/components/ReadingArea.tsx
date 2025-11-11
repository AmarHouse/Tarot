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

type AppState = 'PERSONAL_INFO' | 'IDLE' | 'SHUFFLING' | 'DRAWING' | 'REVEALING' | 'WAITING_FOR_AI' | 'TYPING' | 'READING_COMPLETE';

interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  birthPlace: string;
  gender: 'masculine' | 'feminine';
  zodiacSign: string;
}

const ReadingArea: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('PERSONAL_INFO');
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);
  const [deck, setDeck] = useState<Card[]>([]);
  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [interpretationText, setInterpretationText] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [shuffling, setShuffling] = useState(false);

  // Exibição da Interpretação: Efeito de Digitação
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

  // Lidar com a submissão do formulário de informações pessoais
  const handlePersonalInfoSubmit = (info: PersonalInfo) => {
    setPersonalInfo(info);
    setAppState('IDLE');
    showSuccess(`Bem-vindo(a), ${info.name}!`);
  };

  // Embaralhar com animação
  const shuffleDeck = useCallback(async () => {
    if (appState === 'IDLE') {
      setShuffling(true);
      setAppState('SHUFFLING');
      
      // Simulação de animação de embaralhamento
      for (let i = 0; i < 10; i++) {
        await new Promise(resolve => setTimeout(resolve, 150));
      }
      
      const newDeck = shuffle(deck.length > 0 ? deck : []);
      setDeck(newDeck);
      setShuffling(false);
      setAppState('IDLE');
      showSuccess("Baralho embaralhado!");
    }
  }, [appState, deck]);

  // Sortear cartas
  const drawCards = useCallback(async () => {
    if (appState !== 'IDLE' && appState !== 'READING_COMPLETE') return;

    setAppState('DRAWING');
    setInterpretationText('');
    setDisplayedText('');
    setRevealedIndices([]);
    setAudioUrl(null);
    if (audioElement) {
      audioElement.pause();
      setAudioElement(null);
    }

    const cards = drawThreeCards(deck);
    setDrawnCards(cards);
    setAppState('IDLE'); // Retorna para IDLE, pois a revelação é feita por toque
    showSuccess("Cartas sorteadas! Toque em cada carta para revelar.");
  }, [appState, deck, audioElement]);

  // Revelar carta específica ao toque
  const revealCard = useCallback((index: number) => {
    if (!revealedIndices.includes(index) && drawnCards.length > index) {
      const newRevealedIndices = [...revealedIndices, index];
      setRevealedIndices(newRevealedIndices);
      
      // Se todas as cartas foram reveladas, chamar IA
      if (newRevealedIndices.length === 3) {
        setAppState('WAITING_FOR_AI');
        generateInterpretation(drawnCards, personalInfo)
          .then(text => {
            setInterpretationText(text);
            setAppState('TYPING');
          })
          .catch(error => {
            console.error("Erro na leitura da IA:", error);
            showError("O oráculo está momentaneamente indisponível. Tente novamente.");
            setAppState('IDLE');
          });
      }
    }
  }, [revealedIndices, drawnCards, personalInfo]);

  // Reset da Leitura
  const resetReading = useCallback(() => {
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

  // Renderização baseada no estado da aplicação
  if (appState === 'PERSONAL_INFO') {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif mb-4 text-primary">Oráculo de Tarô Digital</h1>
          <p className="text-lg text-muted-foreground">
            Bem-vindo ao seu consultório místico. Para uma leitura personalizada, precisamos de suas informações.
          </p>
        </div>
        <PersonalInfoForm 
          onSubmit={handlePersonalInfoSubmit}
          isLoading={false}
        />
      </div>
    );
  }

  const isReadingActive = appState !== 'IDLE' || drawnCards.length > 0;
  const isWaitingForAI = appState === 'WAITING_FOR_AI';
  const isComplete = appState === 'READING_COMPLETE';
  const isAudioReady = isComplete && audioUrl && audioElement;
  const allCardsRevealed = revealedIndices.length === 3;

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      {/* Saudação personalizada */}
      {personalInfo && (
        <div className="text-center mb-6">
          <p className="text-lg text-muted-foreground">
            Olá, <strong>{personalInfo.name}</strong> • Signo: <strong>{personalInfo.zodiacSign}</strong>
          </p>
        </div>
      )}

      {/* Tela inicial */}
      <div 
        id="start-screen" 
        className={cn("text-center transition-opacity duration-500", isReadingActive ? "opacity-0 hidden" : "opacity-100")}
      >
        <h2 className="text-2xl font-serif mb-4 text-primary">Sua Leitura de Tarô</h2>
        <p className="text-lg mb-8 text-muted-foreground">
          Concentre-se em sua pergunta. Embaralhe quantas vezes quiser e depois toque nas cartas para revelar.
        </p>
        <div className="flex justify-center gap-4">
          <Button 
            id="shuffle-btn"
            onClick={shuffleDeck} 
            size="lg" 
            variant="outline"
            disabled={shuffling}
            className={cn(shuffling && "animate-pulse")}
          >
            <Shuffle className={cn("w-4 h-4 mr-2", shuffling && "animate-spin")} />
            {shuffling ? 'Embaralhando...' : 'Embaralhar'}
          </Button>
          <Button 
            id="draw-btn"
            onClick={drawCards} 
            size="lg" 
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl"
            disabled={shuffling}
          >
            Sortear Cartas
          </Button>
        </div>
      </div>

      {/* Área de leitura */}
      <div 
        id="reading-area" 
        className={cn("transition-opacity duration-500", !isReadingActive ? "opacity-0 hidden" : "opacity-100")}
      >
        <h2 className="text-2xl font-bold text-center mb-8 text-primary">Suas Três Cartas do Destino</h2>
        
        {/* Cartas */}
        <div className="flex justify-around gap-4 mb-10 flex-wrap">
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

        {/* Loading da IA */}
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
      </div>
    </div>
  );
};

export default ReadingArea;