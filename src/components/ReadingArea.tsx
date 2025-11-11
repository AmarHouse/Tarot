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

type AppState = 'PERSONAL_INFO' | 'SHUFFLING_IDLE' | 'DRAWING' | 'REVEALING' | 'WAITING_FOR_AI' | 'TYPING' | 'READING_COMPLETE';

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
    setAppState('SHUFFLING_IDLE'); // Novo estado inicial após info
    showSuccess(`Bem-vindo(a), ${info.name}! O baralho está sendo embaralhado. Concentre-se em sua pergunta.`);
  };

  // Sortear Cartas (Agora também interrompe o embaralhamento)
  const drawCards = useCallback(async () => {
    if (appState !== 'SHUFFLING_IDLE' && appState !== 'READING_COMPLETE') return;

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

      showSuccess("Baralho parado. Escolhendo suas três cartas do destino...");
      
      // Simula o tempo de sorteio após o embaralhamento ser interrompido
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Embaralha o deck uma última vez (sem animação de espera)
      const cards = drawThreeCards(deck);
      setDrawnCards(cards);
      setReadingDate(new Date()); // Define a data da leitura
      setAppState('REVEALING'); // Muda para REVEALING para permitir revelação manual
      showSuccess("Três cartas sorteadas! Toque em cada uma para descobrir seu destino.");
    } catch (error) {
      showError("Erro ao sortear as cartas.");
      setAppState('SHUFFLING_IDLE');
    }
  }, [appState, deck, audioElement]);

  // Revelar Carta Específica
  const revealCard = useCallback((index: number) => {
    if (appState !== 'REVEALING' || drawnCards.length === 0 || revealedIndices.includes(index)) return;
    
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
            setAppState('REVEALING'); // Volta para REVEALING se falhar
          });
      }
    } catch (error) {
      showError("Erro ao revelar a carta.");
    }
  }, [appState, drawnCards, revealedIndices, personalInfo]);

  // Reset da Leitura
  const resetReading = useCallback(() => {
    setAppState('SHUFFLING_IDLE'); // Volta para o estado de embaralhamento contínuo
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
      
      await downloadReadingAsPDF('reading-report-content', filename);
      showSuccess("Download do PDF concluído!");
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      showError("Falha ao gerar o arquivo PDF.");
    }
  };

  // Lógica de estado
  const isShufflingIdle = appState === 'SHUFFLING_IDLE';
  const isDrawing = appState === 'DRAWING';
  const isRevealing = appState === 'REVEALING';
  const isWaitingForAI = appState === 'WAITING_FOR_AI';
  const isComplete = appState === 'READING_COMPLETE';
  const isAudioReady = isComplete && audioUrl && audioElement;
  const hasDrawnCards = drawnCards.length > 0;
  
  // A área de leitura é visível se não estiver no formulário de info
  const isReadingAreaVisible = appState !== 'PERSONAL_INFO';
  
  // A tela inicial (com o botão de sorteio) é visível se estiver em SHUFFLING_IDLE
  const isStartScreenVisible = isShufflingIdle;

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
        <div className="text-center mb-6 space-y-2 p-3 border-b border-primary/20">
          <p className="text-lg font-serif text-primary">
            {personalInfo.name}
          </p>
          <p className="text-sm text-muted-foreground flex justify-center flex-wrap gap-x-4">
            <span>☀️ Sol: {personalInfo.zodiacSign}</span>
            <span>🌙 Lua: {personalInfo.moonSign}</span>
            <span>⬆️ Asc: {personalInfo.ascendant}</span>
          </p>
        </div>
      )}

      {/* Área de leitura */}
      <div 
        id="reading-area" 
        className={cn("transition-opacity duration-500", isReadingAreaVisible ? "opacity-100" : "opacity-0 hidden")}
      >
        
        {/* Animação de Embaralhamento Contínuo / Tela Inicial */}
        {isShufflingIdle && (
          <div 
            id="start-screen" 
            className="text-center transition-opacity duration-500"
          >
            <h2 className="text-3xl font-serif mb-4 text-primary">O Baralho Cósmico Está em Movimento</h2>
            <p className="text-lg mb-8 text-muted-foreground">
              Concentre-se em sua pergunta mais profunda. O momento certo para a revelação é guiado pela sua intuição.
            </p>
            
            <div className="flex justify-center items-center h-64 my-10 relative">
              {/* Simulação de pilha de cartas se movendo */}
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute w-[150px] h-[225px] bg-primary rounded-lg shadow-2xl border-2 border-primary/50"
                  style={{
                    transform: `translate(${i * 5 - 10}px, ${i * 5 - 10}px) rotate(${i * 2 - 5}deg)`,
                    zIndex: 5 - i,
                    animation: `shuffle-cards 0.5s ease-in-out infinite ${i * 0.1}s`,
                    animationDelay: `${i * 0.1}s`,
                    backgroundImage: `url(${cardBackImage})`,
                    backgroundSize: 'cover',
                  }}
                >
                </div>
              ))}
              <div className="absolute inset-0 flex items-center justify-center z-10">
                  <Shuffle className="w-12 h-12 text-primary-foreground opacity-80 animate-spin" />
              </div>
            </div>
            
            <Button 
              id="draw-btn"
              onClick={drawCards} 
              size="lg" 
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-xl mt-8 text-lg px-8 py-6"
              disabled={isDrawing || isWaitingForAI || isComplete}
            >
              Clique para tirar 3 cartas
            </Button>
          </div>
        )}

        {/* Cartas Sorteadas */}
        {(hasDrawnCards || isDrawing || isRevealing || isWaitingForAI || isComplete) && !isShufflingIdle && (
          <>
            <h2 className="text-3xl font-serif font-bold text-center mb-8 text-primary">O Caminho Revelado</h2>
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
          <div id="ai-loading" className="text-center my-8 p-6 bg-secondary border border-primary/50 rounded-lg shadow-inner">
            <Loader2 className="w-8 h-8 animate-spin inline-block mr-3 text-primary" />
            <span className="text-lg font-medium text-secondary-foreground">O Oráculo está tecendo a tapeçaria do seu destino...</span>
          </div>
        )}

        {/* Interpretação */}
        {(displayedText.length > 0 || isComplete) && (
          <div className="mt-10 p-8 bg-card border border-primary/30 rounded-xl shadow-2xl">
            <h3 className="text-2xl font-serif font-bold mb-4 text-primary border-b border-primary/50 pb-2">A Mensagem do Oráculo:</h3>
            <p id="interpretation" className="interpretation whitespace-pre-wrap text-card-foreground leading-relaxed min-h-16 text-lg">
              {displayedText}
            </p>
            
            <div className="flex justify-end space-x-4 mt-8 flex-wrap gap-2">
              <Button
                id="download-pdf-btn"
                onClick={handleDownloadPDF}
                disabled={!isComplete}
                variant="secondary"
                className="border border-primary/50 text-primary hover:bg-secondary/80"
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
                className="border border-primary/50 text-primary hover:bg-secondary/80"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Nova Leitura
              </Button>
            </div>
          </div>
        )}

        {/* Instruções quando cartas estão sorteadas mas não reveladas */}
        {isRevealing && revealedIndices.length < 3 && (
          <div className="text-center my-8 p-4 bg-secondary border border-primary/50 rounded-lg shadow-md">
            <p className="text-xl font-serif text-primary mb-2">✨ Toque em cada carta para revelar seu destino!</p>
            <p className="text-sm text-muted-foreground">A ordem é: Passado → Presente → Futuro</p>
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