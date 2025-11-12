import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { fetchAstrologicalData } from '@/utils/api';
import { showError } from '@/utils/toast';

export interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  birthHour: number;
  birthMinute: number;
  birthPlace: string;
  gender: 'masculine' | 'feminine';
  zodiacSign: string; // Signo Solar (API)
  moonSign: string; // Signo Lunar (API)
  ascendant: string; // Ascendente (API)
}

interface PersonalInfoFormProps {
  onSubmit: (info: PersonalInfo) => void;
  isLoading: boolean;
}

// URL da imagem do Oráculo
const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

const ASTRO_SIGNS = [
  'Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 
  'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'
];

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
  const [birthHour, setBirthHour] = useState('');
  const [birthMinute, setBirthMinute] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  
  // Removendo estados de Lua e Ascendente, pois serão calculados pela API
  // O usuário não precisa mais preencher esses campos.
  const [isCalculatingAstro, setIsCalculatingAstro] = useState(false);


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
    if (!name || !birthDay || !birthMonth || !birthYear || !birthHour || !birthMinute || !birthPlace) {
        showError("Por favor, preencha todos os campos de nascimento.");
        return;
    }
    
    // 2. Conversão e validação de números
    const day = parseInt(birthDay);
    const month = parseInt(birthMonth);
    const year = parseInt(birthYear);
    const hour = parseInt(birthHour);
    const minute = parseInt(birthMinute);
    
    if (isNaN(day) || isNaN(month) || isNaN(year) || isNaN(hour) || isNaN(minute) ||
        day < 1 || day > 31 || month < 1 || month > 12 || year < 1900 || year > new Date().getFullYear() ||
        hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        showError("Valores de data/hora inválidos.");
        return;
    }
    
    setIsCalculatingAstro(true);

    try {
        // 3. Chamar a API Astrológica para obter dados precisos
        const astroData = await fetchAstrologicalData(
            day,
            month,
            year,
            hour,
            minute,
            birthPlace
        );
        
        // 4. Montar o objeto final com os dados da API
        const birthDate = new Date(year, month - 1, day, hour, minute);
        const gender = deduceGender(name);
        
        onSubmit({ 
            name, 
            birthDate, 
            birthHour: hour,
            birthMinute: minute,
            birthPlace, 
            gender, 
            zodiacSign: astroData.zodiacSign,
            ascendant: astroData.ascendant,
            moonSign: astroData.moonSign
        });

    } catch (error) {
        console.error("Erro ao calcular mapa astral:", error);
        showError(`Falha ao obter dados astrológicos. Por favor, verifique o local de nascimento ou tente novamente mais tarde. Erro: ${error instanceof Error ? error.message : 'Desconhecido'}`);
    } finally {
        setIsCalculatingAstro(false);
    }
  };

  const isDateValid = parseInt(birthDay) >= 1 && parseInt(birthDay) <= 31 && 
                      parseInt(birthMonth) >= 1 && parseInt(birthMonth) <= 12 && 
                      parseInt(birthYear) >= 1900 && parseInt(birthYear) <= new Date().getFullYear();
  
  const calculatedSunSign = isDateValid ? calculateSunSign(parseInt(birthDay), parseInt(birthMonth)) : '...';

  const isFormValid = name && isDateValid && birthHour && birthMinute && birthPlace;
  const isProcessing = isLoading || isCalculatingAstro;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-8 bg-card border border-primary/30 rounded-xl shadow-2xl max-w-md mx-auto">
      <div className="text-center mb-6">
        {/* Imagem do Oráculo em círculo */}
        <img 
          src={ORACLE_IMAGE_URL} 
          alt="Oráculo" 
          className="w-20 h-20 rounded-full object-cover mx-auto mb-4 border-4 border-primary shadow-lg oracle-pulse-animation"
        />
        <h3 className="text-2xl font-serif font-bold text-primary mb-2">Tarô e Astrologia</h3>
        <p className="text-sm text-muted-foreground">
          Para uma leitura oracular de profundidade, precisamos de suas coordenadas de nascimento.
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

      <div className="space-y-2">
        <Label className="text-primary">Hora de Nascimento</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor="hour" className="text-xs text-muted-foreground">Hora</Label>
            <Input
              id="hour"
              type="number"
              min="0"
              max="23"
              value={birthHour}
              onChange={(e) => setBirthHour(e.target.value)}
              className="text-center bg-input/50 border-primary/50"
              required
            />
          </div>
          <div>
            <Label htmlFor="minute" className="text-xs text-muted-foreground">Min</Label>
            <Input
              id="minute"
              type="number"
              min="0"
              max="59"
              value={birthMinute}
              onChange={(e) => setBirthMinute(e.target.value)}
              className="text-center bg-input/50 border-primary/50"
              required
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">💡 A hora exata é crucial para o Ascendente.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="birthPlace" className="text-primary">Local de Nascimento (Cidade)</Label>
        <Input
          id="birthPlace"
          type="text"
          value={birthPlace}
          onChange={(e) => setBirthPlace(e.target.value)}
          required
          className="bg-input/50 border-primary/50 focus:border-primary"
        />
      </div>
      
      {/* Removendo campos de seleção manual de Lua e Ascendente */}
      <div className="p-4 bg-secondary border border-primary/50 rounded-md space-y-2">
        <p className="text-sm font-semibold text-primary">Pré-visualização Astrológica:</p>
        <p className="text-sm text-secondary-foreground">
          <strong>Sol (Calculado Localmente):</strong> {calculatedSunSign}
        </p>
        <p className="text-sm text-secondary-foreground">
          <strong>Lua e Ascendente:</strong> Serão calculados pela API ao iniciar a leitura.
        </p>
      </div>

      <Button 
        type="submit" 
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg transition-all duration-300" 
        disabled={!isFormValid || isProcessing}
      >
        {isProcessing ? (
            <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Calculando Mapa Astral...
            </>
        ) : (
            'Confirmar e Iniciar Leitura'
        )}
      </Button>
    </form>
  );
};

export default PersonalInfoForm;