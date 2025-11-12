import React from "react";
import { Card } from "@/data/tarotDeck";
import { PersonalInfo } from "@/components/ReadingArea"; // Now correctly imported
import { cn } from "@/lib/utils";

interface ReadingReportProps {
  drawnCards: Card[];
  interpretationText: string;
  personalInfo: PersonalInfo;
  readingDate: Date;
}

// URL da imagem do Oráculo (copiada de PersonalInfoForm.tsx)
const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

const ReadingReport: React.FC<ReadingReportProps> = ({
  drawnCards,
  interpretationText,
  personalInfo,
  readingDate,
}) => {
  const positions = ['Passado', 'Presente', 'Futuro'];

  // Limpa o texto para evitar 'undefined' no final
  const cleanInterpretationText = String(interpretationText).trim();
  
  // Divide o texto em parágrafos para renderização individual
  const paragraphs = cleanInterpretationText.split('\n\n').map(p => p.trim()).filter(p => p.length > 0);

  return (
    // O ID 'reading-report-content' será usado pelo html2canvas
    <div id="reading-report-content" className="p-8 bg-white text-gray-900 w-[800px] mx-auto shadow-xl">
      
      {/* Imagem da Orácula no topo */}
      <div className="text-center mb-6">
        <img 
          src={ORACLE_IMAGE_URL} 
          alt="Oráculo" 
          className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-gray-700 shadow-lg"
        />
        <h1 className="text-3xl font-serif text-center border-b pb-2 border-gray-300">
          Relatório Oracular Personalizado
        </h1>
      </div>
      
      <p className="text-sm text-center text-gray-600 mb-6">
        Data da Leitura: {readingDate.toLocaleDateString('pt-BR', { dateStyle: 'long' })}
      </p>

      {personalInfo && (
        <div className="mb-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h2 className="text-xl font-semibold mb-2 text-gray-800">Mapa Astral do Consulente</h2>
          <div className="grid grid-cols-3 gap-2 text-sm">
            <p><strong>Nome:</strong> {personalInfo.name}</p>
            <p><strong>Sol:</strong> {personalInfo.zodiacSign}</p>
            <p><strong>Lua:</strong> {personalInfo.moonSign === 'Desconhecido' ? 'Calculado pela IA' : personalInfo.moonSign}</p>
            <p><strong>Ascendente:</strong> {personalInfo.ascendant === 'Desconhecido' ? 'Calculado pela IA' : personalInfo.ascendant}</p>
            <p><strong>Nascimento:</strong> {personalInfo.birthPlace}</p>
            <p><strong>Hora:</strong> {personalInfo.birthHour.toString().padStart(2, '0')}:{personalInfo.birthMinute.toString().padStart(2, '0')}</p>
          </div>
        </div>
      )}

      <h2 className="text-2xl font-bold mb-4 text-gray-800">As Cartas Reveladas</h2>
      <div className="flex justify-around space-x-4 mb-8" style={{ pageBreakInside: 'avoid' }}>
        {drawnCards.map((card, index) => (
          <div key={card.id} className="w-1/3 flex flex-col items-center text-center">
            <h3 className="text-lg font-medium mb-2 text-gray-700">{positions[index]}</h3>
            <div className="w-full max-w-[150px] aspect-[2/3] border-2 border-gray-400 rounded-lg overflow-hidden shadow-md">
              <img 
                src={card.image} 
                alt={card.name} 
                className="w-full h-full object-cover" 
              />
            </div>
            <p className="mt-2 font-semibold text-lg">{card.name}</p>
          </div>
        ))}
      </div>

      <h2 className="text-2xl font-bold mb-4 text-gray-800 border-t pt-4" style={{ pageBreakAfter: 'avoid' }}>A Mensagem do Oráculo</h2>
      <div className="prose max-w-none">
        {paragraphs.map((p, index) => (
          <p 
            key={index} 
            className="whitespace-pre-wrap leading-relaxed text-gray-800 mb-4"
            // Aplicando estilos CSS nativos para controle de quebra de página
            style={{ pageBreakInside: 'avoid', breakInside: 'avoid', orphans: 4, widows: 4 }} 
          >
            {p}
          </p>
        ))}
      </div>
      
      <div className="mt-10 text-center text-xs text-gray-500 border-t pt-4" style={{ pageBreakBefore: 'avoid' }}>
        <p>Relatório gerado pelo Oráculo de Tarô Digital com IA.</p>
      </div>
    </div>
  );
};

export default ReadingReport;