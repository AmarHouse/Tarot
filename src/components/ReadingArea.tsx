import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Card } from '@/data/tarotDeck';
import { drawThreeCards, shuffle } from '@/utils/tarotLogic';
import { generateInterpretation, generateConcatenatedSpeech } from '@/utils/api'; // Importando a nova função
import TarotCard from './TarotCard';
import PersonalInfoForm from './PersonalInfoForm';
import ReadingReport from './ReadingReport';
import { Button } from '@/components/ui/button';
import { Loader2, Volume2, RotateCcw, Download, Music } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { cn } from '@/lib/utils';
import { useTarotDeck } from '@/hooks/use-tarot-deck';
import { downloadReadingAsPDF } from '@/utils/pdfGenerator';
import { useBackgroundMusic } from '@/hooks/useBackgroundMusic';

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

const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

const ReadingArea: React.FC = () => {
  const { deck, cardBackImage } = useTarotDeck();
  const { shuffleAndPlay } = useBackgroundMusic();
  
  const [appState, setAppState] = useState<AppState>('PERSONAL_INFO');
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);
  const [drawnCards, setDrawnCards] = useState<Card[]>([]);
  const [revealedIndices, setRevealedIndices] = useState<number[]>([]);
  const [interpretationText, setInterpretationText] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  
  // Novos estados de carregamento
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [isAudioGenerating, setIsAudioGenerating] = useState(false);
  
  // Estado para armazenar a URL do áudio (agora MP3)
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  
  const [readingDate, setReadingDate] = useState<Date | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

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
          
          // Inicia a geração do áudio após o término da digitação
          setIsAudioGenerating(true);
          // CHAMA A NOVA FUNÇÃO DE CONCATENAÇÃO
          generateConcatenatedSpeech(interpretationText)
            .then(url => {
              setAudioUrl(url);
              
              // Inicializa o player de áudio com a URL
              if (!audioPlayerRef.current) {
                audioPlayerRef.current = new Audio();
                audioPlayerRef.current.volume = 1.0;
                audioPlayerRef.current.loop = false; // Não queremos loop na leitura
              }
              audioPlayerRef.current.src = url;
              audioPlayerRef.current.load();
              
              setAppState('READING_COMPLETE');
              showSuccess("Áudio da interpretação pronto para reprodução!");
            })
            .catch(error => {
              console.error("Erro ao gerar áudio:", error);
              showError("Falha ao gerar áudio. O texto pode ser muito longo ou houve um erro na codificação MP3.");
              setAppState('READING_COMPLETE'); // Permite que o usuário continue lendo o texto
            })
            .finally(() => {
              setIsAudioGenerating(false);
            });
        }
      }, 30);

      return () => clearInterval(typingInterval);
    }
  }, [appState, interpretationText]);
  
  // Submissão do formulário de informações pessoais
  const handlePersonalInfoSubmit = (info: PersonalInfo) => {
    setPersonalInfo(info);
    setAppState('SHUFFLING_IDLE');
    shuffleAndPlay(); // <--- Inicia a música de fundo aqui, após a primeira interação
    showSuccess(`Bem-vindo(a), ${info.name}! O baralho está sendo embaralhado. Concentre-se em sua pergunta.`);
  };

  // Sortear Cartas
  const drawCards = useCallback(async () => {
    if (appState !== 'SHUFFLING_IDLE' && appState !== 'READING_COMPLETE') return;

    try {
      
      setAppState('DRAWING');
      setInterpretationText('');
      setDisplayedText('');
      setRevealedIndices([]);
      setAudioUrl(null);
      audioPlayerRef.current?.pause();
      
      // Revoga a URL do Blob anterior para liberar memória
      if (audioPlayerRef.current?.src) {
        URL.revokeObjectURL(audioPlayerRef.current.src);
        audioPlayerRef.current.src = '';
      }

      showSuccess("Baralho parado. Escolhendo suas três cartas do destino...");
      
      await new Promise(resolve => setTimeout(resolve, 1000));

      const cards = drawThreeCards(deck);
      setDrawnCards(cards);
      setReadingDate(new Date());
      setAppState('REVEALING');
      showSuccess("Três cartas sorteadas! Toque em cada uma para descobrir seu destino.");
    } catch (error) {
      showError("Erro ao sortear as cartas.");
      setAppState('SHUFFLING_IDLE');
    }
  }, [appState, deck]);

  // Revelar Carta Específica
  const revealCard = useCallback((index: number) => {
    if (appState !== 'REVEALING' || drawnCards.length === 0 || revealedIndices.includes(index)) return;
    
    try {
      const newRevealedIndices = [...revealedIndices, index];
      setRevealedIndices(newRevealedIndices);
      
      showSuccess(`Carta revelada: ${drawnCards[index].name}!`);
      
      // Verifica se todas as 3 cartas foram reveladas
      if (newRevealedIndices.length === 3) {
        setAppState('WAITING_FOR_AI');
        generateInterpretation(drawnCards, personalInfo)
          .then(text => {
            // Garante que o texto não seja 'undefined'
            const cleanText = text ? text.trim() : "Não foi possível obter a interpretação da IA.";
            setInterpretationText(cleanText);
            setAppState('TYPING');
          })
          .catch(error => {
            console.error("Erro na leitura da IA:", error);
            showError("O oráculo está momentaneamente indisponível. Tente novamente.");
            setAppState('REVEALING');
          });
      }
    } catch (error) {
      showError("Erro ao revelar a carta.");
    }
  }, [appState, drawnCards, revealedIndices, personalInfo]);

  // Reset da Leitura
  const resetReading = useCallback(() => {
    setAppState('SHUFFLING_IDLE');
    setDrawnCards([]);
    setRevealedIndices([]);
    setInterpretationText('');
    setDisplayedText('');
    
    // Limpeza do áudio
    if (audioPlayerRef.current?.src) {
      URL.revokeObjectURL(audioPlayerRef.current.src);
      audioPlayerRef.current.src = '';
    }
    setAudioUrl(null);
    setReadingDate(null);
    audioPlayerRef.current?.pause();
  }, []);

  const handlePlayAudio = () => {
    const audio = audioPlayerRef.current;
    if (audio && audioUrl) {
      if (audio.paused) {
        audio.play().catch(e => showError("Falha na reprodução automática. Tente novamente."));
      } else {
        audio.pause();
      }
    }
  };

  const handleDownloadPDF = async () => {
    if (!readingDate || drawnCards.length === 0 || !interpretationText) {
      showError("A leitura deve estar completa para gerar o PDF.");
      return;
    }
    
    setIsPdfGenerating(true);
    try {
      showSuccess("Preparando a consulta para download...");
      const filename = `Consulta_Tarot_${personalInfo?.name || 'Anonimo'}_${readingDate.toISOString().split('T')[0]}.pdf`;
      
      await downloadReadingAsPDF('reading-report-content', filename);
      showSuccess("Download da consulta concluído!");
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      showError("Falha ao gerar o arquivo PDF.");
    } finally {
      setIsPdfGenerating(false);
    }
  };
  
  const handleDownloadAudio = () => {
    if (audioUrl) {
      const link = document.createElement('a');
      link.href = audioUrl;
      // Usando a extensão .mp3, que é o formato final após a codificação
      const filename = `Consulta_Tarot_Audio_${personalInfo?.name || 'Anonimo'}_${readingDate?.toISOString().split('T')[0] || 'data'}.mp3`;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showSuccess("Download do áudio iniciado!");
    } else {
      showError("Áudio não está pronto para download.");
    }
  };

  // Lógica de estado
  const isShufflingIdle = appState === 'SHUFFLING_IDLE';
  const isDrawing = appState === 'DRAWING';
  const isRevealing = appState === 'REVEALING';
  const isWaitingForAI = appState === 'WAITING_FOR_AI';
  const isComplete = appState === 'READING_COMPLETE';
  const isAudioReady = isComplete && audioUrl && !isAudioGenerating;
  const hasDrawnCards = drawnCards.length > 0;
  
  // A área de leitura é visível se não estiver no formulário de info
  const isReadingAreaVisible = appState !== 'PERSONAL_INFO';
  
  // Determina o texto do botão de áudio
  const audioButtonText = audioPlayerRef.current && !audioPlayerRef.current.paused ? 'Pausar Áudio' : 'Ouvir Interpretação';

  if (appState === 'PERSONAL_INFO') {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-serif mb-2 sm:mb-4 text-primary">Oráculo de Tarô Digital</h1>
          <p className="text-base sm:text-lg text-muted-foreground">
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
    <div className="p-2 md:p-8 max-w-6xl mx-auto"> {/* Reduzindo padding em mobile */}
      {/* Saudação personalizada com mapa astral */}
      {personalInfo && (
        <div className="text-center mb-4 sm:mb-6 space-y-1 p-3 border-b border-primary/20">
          <p className="text-lg font-serif text-primary">
            {personalInfo.name}
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground flex justify-center flex-wrap gap-x-4">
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
            <h2 className="text-2xl sm:text-3xl font-serif mb-3 text-primary">O Baralho Cósmico Está em Movimento</h2>
            <p className="text-base sm:text-lg mb-6 text-muted-foreground">
              Concentre-se em sua pergunta mais profunda. O momento certo para a revelação é guiado pela sua intuição.
            </p>
            
            {/* Imagem do Oráculo na tela de embaralhamento */}
            <img 
              src={ORACLE_IMAGE_URL} 
              alt="Oráculo" 
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover mx-auto mb-6 border-4 border-primary shadow-xl animate-pulse"
            />

            <div className="flex justify-center items-center h-56 sm:h-64 my-8 relative"> {/* Altura ajustada */}
              {/* Simulação de pilha de cartas se movendo e sobrepondo */}
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute w-[120px] h-[180px] sm:w-[150px] sm:h-[225px] bg-primary rounded-lg shadow-2xl border-2 border-primary/50 shuffling-animation"
                  style={{
                    // Ajustando a posição inicial para criar a pilha
                    transform: `translate(${i * 2 - 4}px, ${i * 2 - 4}px) rotate(${i * 1 - 2}deg)`,
                    zIndex: 5 - i,
                    animationDelay: `${i * 0.1}s`,
                    backgroundImage: `url(${cardBackImage})`,
                    backgroundSize: 'cover',
                  }}
                >
                </div>
              ))}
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

        {/* Cartas Sorteadas */}
        {(hasDrawnCards || isDrawing || isRevealing || isWaitingForAI || isComplete) && !isShufflingIdle && (
          <>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-center mb-6 text-primary">O Caminho Revelado</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 justify-items-center gap-6 sm:gap-8 mb-8 sm:mb-10">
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
          <div id="ai-loading" className="text-center my-6 p-4 bg-secondary border border-primary/50 rounded-lg shadow-inner">
            <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 animate-spin inline-block mr-3 text-primary" />
            <span className="text-base sm:text-lg font-medium text-secondary-foreground">O Oráculo está tecendo a tapeçaria do seu destino...</span>
          </div>
        )}

        {/* Interpretação */}
        {(displayedText.length > 0 || isComplete) && (
          <div className="mt-8 p-4 sm:p-8 bg-card border border-primary/30 rounded-xl shadow-2xl">
            <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3 text-primary border-b border-primary/50 pb-2">A Mensagem do Oráculo:</h3>
            <p id="interpretation" className="interpretation whitespace-pre-wrap text-card-foreground leading-relaxed min-h-16 text-base sm:text-lg">
              {displayedText}
            </p>
            
            <div className="flex justify-end space-x-2 sm:space-x-4 mt-6 sm:mt-8 flex-wrap gap-2">
              {/* Botão Baixar Consulta (PDF) */}
              <Button
                id="download-pdf-btn"
                onClick={handleDownloadPDF}
                disabled={!isComplete || isPdfGenerating}
                variant="secondary"
                className="border border-primary/50 text-primary hover:bg-secondary/80 text-xs sm:text-sm"
              >
                {isPdfGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Baixar PDF
                  </>
                )}
              </Button>
              
              {/* Botão Ouvir/Pausar Áudio */}
              <Button
                id="play-audio-btn"
                onClick={handlePlayAudio}
                disabled={!isAudioReady || isAudioGenerating}
                className={cn(
                  "text-white text-xs sm:text-sm",
                  isAudioReady ? "bg-green-600 hover:bg-green-700" : "bg-gray-500 cursor-not-allowed"
                )}
              >
                {isAudioGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Áudio...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 mr-2" />
                    {audioButtonText}
                  </>
                )}
              </Button>
              
              {/* Botão Baixar Áudio */}
              <Button
                id="download-audio-btn"
                onClick={handleDownloadAudio}
                disabled={!isAudioReady || isAudioGenerating}
                variant="outline"
                className="border border-primary/50 text-primary hover:bg-secondary/80 text-xs sm:text-sm"
              >
                <Music className="w-4 h-4 mr-2" />
                Baixar Áudio
              </Button>
            </div>
          </div>
        )}

        {/* Instruções quando cartas estão sorteadas mas não reveladas */}
        {isRevealing && revealedIndices.length < 3 && (
          <div className="text-center my-6 p-3 bg-secondary border border-primary/50 rounded-lg shadow-md">
            <p className="text-base sm:text-xl font-serif text-primary mb-1">✨ Toque em qualquer carta para revelar seu destino!</p>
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