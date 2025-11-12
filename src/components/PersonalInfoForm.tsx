import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  birthHour: number;
  birthMinute: number;
  birthPlace: string;
  gender: 'masculine' | 'feminine';
  zodiacSign: string; // Signo Solar
  moonSign: string; // Signo Lunar (calculado)
  ascendant: string; // Ascendente (calculado)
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

// Funções de cálculo astrológico (revertidas para o estado anterior)

// Função simplificada para calcular o Signo Solar (Zodiac Sign)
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

// Funções de cálculo complexo (Placeholder para reverter o estado anterior)
// Como as funções originais de cálculo complexo não estavam no contexto, 
// e o usuário quer o estado anterior, vou restaurar a estrutura que usava 
// os campos de seleção, mas sem as funções de cálculo que eu havia removido.
// O estado anterior que você me forneceu JÁ TINHA os campos de seleção para Lua e Ascendente.
// Portanto, vou restaurar o arquivo exatamente como estava antes da minha última edição.

const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({ onSubmit, isLoading }) => {
  const [name, setName] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthHour, setBirthHour] = useState('');
  const [birthMinute, setBirthMinute] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  
  // Estados para Lua e Ascendente (que o usuário estava preenchendo)
  const [moonSign, setMoonSign] = useState('');
  const [ascendant, setAscendant] = useState('');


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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const day = parseInt(birthDay);
    const month = parseInt(birthMonth);
    const year = parseInt(birthYear);
    const hour = parseInt(birthHour);
    const minute = parseInt(birthMinute);
    
    if (name && day >= 1 && day <= 31 && month >= 1 && month <= 12 && 
        year >= 1900 && year <= new Date().getFullYear() &&
        hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59 &&
        birthPlace && moonSign && ascendant) {
      
      const birthDate = new Date(year, month - 1, day, hour, minute);
      const gender = deduceGender(name);
      const sunSign = calculateSunSign(day, month);
      
      onSubmit({ 
        name, 
        birthDate, 
        birthHour: hour,
        birthMinute: minute,
        birthPlace, 
        gender, 
        zodiacSign: sunSign,
        ascendant: ascendant,
        moonSign: moonSign
      });
    }
  };

  const isDateValid = parseInt(birthDay) >= 1 && parseInt(birthDay) <= 31 && 
                      parseInt(birthMonth) >= 1 && parseInt(birthMonth) <= 12 && 
                      parseInt(birthYear) >= 1900 && parseInt(birthYear) <= new Date().getFullYear();
  
  const calculatedSunSign = isDateValid ? calculateSunSign(parseInt(birthDay), parseInt(birthMonth)) : '...';

  const isFormValid = name && isDateValid && birthHour && birthMinute && birthPlace && moonSign && ascendant;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-8 bg-card border border-primary/30 rounded-xl shadow-2xl max-w-md mx-auto">
      <div className="text-center mb-6">
        {/* Imagem do Oráculo em círculo */}
        <img 
          src={ORACLE_IMAGE_URL} 
          alt="Oráculo" 
          className="w-20 h-20 rounded-full object-cover mx-auto mb-4 border-4 border-primary shadow-lg oracle-pulse-animation"
        />
        <h3 className="text-2xl font-serif font-bold text-primary mb-2">Tarô</h3>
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
        <p className="text-xs text-muted-foreground">💡 Se não souber a hora exata, use uma estimativa (ex: 12:00 para meio-dia)</p>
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
      
      {/* Campos de entrada para Lua e Ascendente */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="moonSign" className="text-primary">Seu Signo Lunar</Label>
          <Select value={moonSign} onValueChange={setMoonSign} required>
            <SelectTrigger id="moonSign" className="bg-input/50 border-primary/50">
              <SelectValue placeholder="Selecione a Lua" />
            </SelectTrigger>
            <SelectContent>
              {ASTRO_SIGNS.map(sign => (
                <SelectItem key={sign} value={sign}>{sign}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            *Se não souber, use o signo solar.
          </p>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="ascendant" className="text-primary">Seu Ascendente</Label>
          <Select value={ascendant} onValueChange={setAscendant} required>
            <SelectTrigger id="ascendant" className="bg-input/50 border-primary/50">
              <SelectValue placeholder="Selecione o Ascendente" />
            </SelectTrigger>
            <SelectContent>
              {ASTRO_SIGNS.map(sign => (
                <SelectItem key={sign} value={sign}>{sign}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            *Se não souber, use o signo solar.
          </p>
        </div>
      </div>

      {isDateValid && (
        <div className="p-4 bg-secondary border border-primary/50 rounded-md space-y-2">
          <p className="text-sm font-semibold text-primary">Pré-visualização Astrológica:</p>
          <p className="text-sm text-secondary-foreground">
            <strong>Sol:</strong> {calculatedSunSign}
          </p>
          <p className="text-sm text-secondary-foreground">
            <strong>Lua:</strong> {moonSign || 'Aguardando seleção...'}
          </p>
          <p className="text-sm text-secondary-foreground">
            <strong>Ascendente:</strong> {ascendant || 'Aguardando seleção...'}
          </p>
        </div>
      )}

      <Button 
        type="submit" 
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg transition-all duration-300" 
        disabled={!isFormValid || isLoading}
      >
        {isLoading ? 'Calculando o Cosmos...' : 'Confirmar e Iniciar Leitura'}
      </Button>
    </form>
  );
};

export default PersonalInfoForm;