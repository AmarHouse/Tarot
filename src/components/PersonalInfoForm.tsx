import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { showError } from '@/utils/toast';
import { Loader2 } from 'lucide-react'; // Importando Loader2

export interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  gender: 'masculine' | 'feminine';
  birthPlace: string; // Adicionando local de nascimento
  // Campos astrológicos removidos
}

interface PersonalInfoFormProps {
  onSubmit: (info: PersonalInfo) => void;
  isLoading: boolean;
}

// URL da imagem do Oráculo
const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

// Função simplificada para calcular o Signo Solar (Zodiac Sign) - Mantida apenas para pré-visualização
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


const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({ onSubmit, isLoading }) => {
  const [name, setName] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthPlace, setBirthPlace] = useState(''); // NOVO ESTADO
  
  // O estado de cálculo astrológico não é mais necessário
  const [isProcessing, setIsProcessing] = useState(false);


  // Dedução de gênero pelo nome (mantida)
  const deduceGender = (name: string): 'masculine' | 'feminine' => {
    const lowerName = name.toLowerCase();
    const feminineEndings = ['a', 'ana', 'ina', 'lia', 'nia', 'cia', 'dra', 'ela', 'helen', 'rita', 'alice', 'maria', 'ana', 'elena', 'beatriz', 'cristina', 'denise', 'fernanda', 'gabriela', 'helena', 'isabel', 'joana', 'katia', 'lucia', 'monica', 'nadia', 'olivia', 'patricia', 'quira', 'rosana', 'sandra', 'tatiana', 'ursula', 'valeria', 'wanda', 'xuxa', 'yara', 'zilda'];
    const masculineEndings = ['o', 'ão', 'u', 'al', 'el', 'il', 'ol', 'ul', 'ar', 'er', 'ir', 'or', 'ur', 'es', 'is', 'os', 'us', 'el', 'iel', 'uel', 'caio', 'henrique', 'lucas', 'paulo', 'roberto', 'francisco', 'fernando', 'gabriel', 'ricardo', 'daniel', 'eduardo', 'felipe', 'gustavo', 'hector', 'igor', 'joão', 'kleber', 'luis', 'marcelo', 'nicolas', 'oscar', 'pedro', 'rafael', 'samuel', 'thiago', 'vicente', 'wilson', 'xander', 'yago', 'zeca'];

    const isFeminine = feminineEndings.some(suffix => lowerName.endsWith(suffix));
    const isMasculine = masculineEndings.some(suffix => lowerName.endsWith(suffix));

    if (isFeminine && !isMasculine) return 'feminine';
    if (isMasculine && !isFeminine) return 'masculine';
    
    return 'feminine';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Validação de campos vazios (strings)
    if (!name || !birthDay || !birthMonth || !birthYear || !birthPlace) {
        showError("Por favor, preencha todos os campos (Nome, Data e Local de Nascimento).");
        return;
    }
    
    // 2. Conversão e validação de números
    const day = parseInt(birthDay);
    const month = parseInt(birthMonth);
    const year = parseInt(birthYear);
    
    if (isNaN(day) || isNaN(month) || isNaN(year) ||
        day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > new Date().getFullYear()) {
        showError("Valores de data inválidos.");
        return;
    }
    
    setIsProcessing(true);

    try {
        // 3. Montar o objeto final
        const birthDate = new Date(year, month - 1, day);
        const gender = deduceGender(name);
        
        onSubmit({ 
            name, 
            birthDate, 
            gender, 
            birthPlace, // Incluindo o novo campo
        });

    } catch (error) {
        // Não deve haver erro aqui, pois não há chamada de API
        console.error("Erro ao processar dados:", error);
        showError(`Falha ao processar dados. Erro: ${error instanceof Error ? error.message : 'Desconhecido'}`);
    } finally {
        setIsProcessing(false);
    }
  };

  const isDateValid = parseInt(birthDay) >= 1 && parseInt(birthDay) <= 31 && 
                      parseInt(birthMonth) >= 1 && parseInt(birthMonth) <= 12 && 
                      parseInt(birthYear) >= 1900 && parseInt(birthYear) <= new Date().getFullYear();
  
  const calculatedSunSign = isDateValid ? calculateSunSign(parseInt(birthDay), parseInt(birthMonth)) : '...';

  const isFormValid = name && isDateValid && birthPlace;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-8 bg-card border border-primary/30 rounded-xl shadow-2xl max-w-md mx-auto">
      <div className="text-center mb-6">
        {/* Imagem do Oráculo em círculo */}
        <img 
          src={ORACLE_IMAGE_URL} 
          alt="Oráculo" 
          className="w-20 h-20 rounded-full object-cover mx-auto mb-4 border-4 border-primary shadow-lg oracle-pulse-animation"
        />
        <h3 className="text-2xl font-serif font-bold text-primary mb-2">Tarô e Contexto Histórico</h3>
        <p className="text-sm text-muted-foreground">
          Para uma leitura de profundidade, precisamos do seu nome e ano de nascimento.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name" className="text-primary">Seu Nome</Label>
        <Input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="bg-input/50 border-primary/50 focus:border-primary"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-primary">Data de Nascimento</Label>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label htmlFor="day" className="text-xs text-muted-foreground">Dia</Label>
            <Input
              id="day"
              type="number"
              min="1"
              max="31"
              value={birthDay}
              onChange={(e) => setBirthDay(e.target.value)}
              className="text-center bg-input/50 border-primary/50"
              required
            />
          </div>
          <div>
            <Label htmlFor="month" className="text-xs text-muted-foreground">Mês</Label>
            <Input
              id="month"
              type="number"
              min="1"
              max="12"
              value={birthMonth}
              onChange={(e) => setBirthMonth(e.target.value)}
              className="text-center bg-input/50 border-primary/50"
              required
            />
          </div>
          <div>
            <Label htmlFor="year" className="text-xs text-muted-foreground">Ano</Label>
            <Input
              id="year"
              type="number"
              min="1900"
              max={new Date().getFullYear()}
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
              className="text-center bg-input/50 border-primary/50"
              required
            />
          </div>
        </div>
      </div>
      
      {/* NOVO CAMPO: Local de Nascimento */}
      <div className="space-y-2">
        <Label htmlFor="birthPlace" className="text-primary">Local de Nascimento (Cidade/País)</Label>
        <Input
          id="birthPlace"
          type="text"
          value={birthPlace}
          onChange={(e) => setBirthPlace(e.target.value)}
          required
          placeholder="Ex: São Paulo, Brasil"
          className="bg-input/50 border-primary/50 focus:border-primary"
        />
      </div>
      
      <div className="p-4 bg-secondary border border-primary/50 rounded-md space-y-2">
        <p className="text-sm font-semibold text-primary">Análise de Contexto:</p>
        <p className="text-sm text-secondary-foreground">
          <strong>Signo Solar (Calculado):</strong> {calculatedSunSign}
        </p>
      </div>

      <Button 
        type="submit" 
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg transition-all duration-300" 
        disabled={!isFormValid || isProcessing || isLoading}
      >
        {isProcessing || isLoading ? (
            <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Iniciando Leitura...
            </>
        ) : (
            'Confirmar e Iniciar Leitura'
        )}
      </Button>
    </form>
  );
};

export default PersonalInfoForm;