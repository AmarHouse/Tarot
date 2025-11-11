import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Card } from '@/data/tarotDeck';
import { drawThreeCards, shuffle } from '@/utils/tarotLogic';
import { generateInterpretation, generateSpeech } from '@/utils/api';
import TarotCard from './TarotCard';
import PersonalInfoForm from './PersonalInfoForm';
import ReadingReport from './ReadingReport'; // Importando o novo componente
import { Button } from '@/components/ui/button';
import { Loader2, Volume2, RotateCcw, Shuffle, Download } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { cn } from '@/lib/utils';
import { useTarotDeck } from '@/hooks/use-tarot-deck';
import { downloadReadingAsPDF } from '@/utils/pdfGenerator'; // Importando a função de PDF

type AppState = 'PERSONAL_INFO' | 'IDLE' | 'SHUFFLING' | 'DRAWING' | 'REVEALING' | 'WAITING_FOR_AI' | 'TYPING' | 'READING_COMPLETE';

export interface PersonalInfo {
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
  const { deck, cardBackImage } = useTarotDeck(); // Desestruturando cardBackImage
  const [appState, setAppState] = useState<AppState>('PERSONAL_INFO');
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);
  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [interpretationText, setInterpretationText] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [readingDate, setReadingDate] = useState<Date | null>(null); // Nova data da leitura
  const reportRef = useRef<HTMLDivElement>(null); // Ref para o relatório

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
    setPersonalInfo(info);
    setAppState('IDLE');
    showSuccess(`Bem-vindo(a), ${info.name}! Seu mapa astral foi calculado.`);
  };

  // Embaralhar Deck COM ANIMAÇÃO
  const shuffleDeck = useCallback(async () => {
    if (appState !== 'IDLE' && appState !== 'READING_COMPLETE') return;

    try {
      setAppState('SHUFFLING');
      setDrawnCards([]);
      setReadingDate(null); // Limpa a data
      showSuccess("Embaralhando o baralho misticamente...");
      
      // Animação de shuffle - 4 segundos (DOBRO DO TEMPO)
      await new Promise(resolve => setTimeout(resolve, 4000));
      
      shuffle(deck);
      
      setAppState('IDLE');
      showSuccess("Baralho pronto para a leitura! Clique em 'Revelar o Destino'.");
    } catch (error) {
      showError("Erro ao embaralhar o baralho.");
      setAppState('IDLE');
    }
  }, [appState, deck]);

  // Sortear Cartas
  const drawCards = useCallback(async () => {
    if (appState !== 'IDLE') return;

    try {
      setAppState('DRAWING');
      setInterpretationText('');
      setDisplayedText('');
      setRevealedIndices([]);
      setAudioUrl(null);
      if (audioElement) {
        audioElement.pause();
        setAudioElement(null);
      }

      showSuccess("Escolhendo suas três cartas do destino...");
      await new Promise(resolve => setTimeout(resolve, 1000));

      const cards = drawThreeCards(deck);
      setDrawnCards(cards);
      setReadingDate(new Date()); // Define a data da leitura
      setAppState('IDLE'); // Volta para IDLE para permitir revelação manual
      showSuccess("Três cartas reveladas! Toque em cada uma para descobrir seu destino.");
    } catch (error) {
      showError("Erro ao sortear as cartas.");
      setAppState('IDLE');
    }
  }, [appState, deck, audioElement]);

  // Revelar Carta Específica
  const revealCard = useCallback((index: number) => {
    if (appState !== 'IDLE' || drawnCards.length === 0 || revealedIndices.includes(index)) return;
    
    try {
      const newRevealedIndices = [...revealedIndices, index];
      setRevealedIndices(newRevealedIndices);
      
      showSuccess(`Carta revelada: ${drawnCards[index].name}!`);
      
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
    } catch (error) {
      showError("Erro ao revelar a carta.");
    }
  }, [appState, drawnCards, revealedIndices, personalInfo]);

  // Reset da Leitura
  const resetReading = useCallback(() => {
    setAppState('IDLE');
    setDrawnCards([]);
    setRevealedIndices([]);
    setInterpretationText('');
    setDisplayedText('');
    setAudioUrl(null);
    setReadingDate(null);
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

  const handleDownloadPDF = async () => {
    if (!readingDate || drawnCards.length === 0 || !interpretationText) {
      showError("A leitura deve estar completa para gerar o PDF.");
      return;
    }
    
    try {
      showSuccess("Preparando o relatório para download...");
      const filename = `Leitura_Tarot_${personalInfo?.name || 'Anonimo'}_${readingDate.toISOString().split('T')[0]}.pdf`;
      
      // O componente ReadingReport é renderizado condicionalmente abaixo, mas precisa estar no DOM
      // para o html2canvas funcionar. Ele está escondido, mas presente.
      await downloadReadingAsPDF('reading-report-content', filename);
      showSuccess("Download do PDF concluído!");
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      showError("Falha ao gerar o arquivo PDF.");
    }
  };

  // Lógica de estado
  const isShuffling = appState === 'SHUFFLING';
  const isWaitingForAI = appState === 'WAITING_FOR_AI';
  const isComplete = appState === 'READING_COMPLETE';
  const isAudioReady = isComplete && audioUrl && audioElement;
  const hasDrawnCards = drawnCards.length > 0;
  const isReadingAreaVisible = appState !== 'IDLE' || hasDrawnCards || isShuffling;
  const isStartScreenVisible = appState === 'IDLE' && !hasDrawnCards && !isShuffling;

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
        {/* Animação de Embaralhamento APRIMORADA */}
        {isShuffling && (
          <div className="flex justify-center items-center h-64 my-10 relative">
            {/* Simulação de pilha de cartas se movendo */}
            {[...Array(5)].map((_, i) => (
              <div 
                key={i}
                className="absolute w-[150px] h-[225px] bg-primary rounded-lg shadow-2xl border-2 border-primary-foreground"
                style={{
                  transform: `translate(${i * 5 - 10}px, ${i * 5 - 10}px) rotate(${i * 2 - 5}deg)`,
                  zIndex: 5 - i,
                  animation: `shuffle-cards 0.5s ease-in-out infinite ${i * 0.1}s`,
                  animationDelay: `${i * 0.1}s`,
                  backgroundImage: `url(${cardBackImage})`, // USANDO cardBackImage
                  backgroundSize: 'cover',
                }}
              >
              </div>
            ))}
            <div className="absolute inset-0 flex items-center justify-center z-10">
                <Shuffle className="w-12 h-12 text-primary-foreground animate-spin" />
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
                id="download-pdf-btn"
                onClick={handleDownloadPDF}
                disabled={!isComplete}
                variant="secondary"
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar Relatório (PDF)
              </Button>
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
      
      {/* O ReadingReport é renderizado fora da tela (hidden) para ser capturado pelo html2canvas */}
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