import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar as CalendarIcon, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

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

interface PersonalInfoFormProps {
  onSubmit: (info: PersonalInfo) => void;
  isLoading: boolean;
}

const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({ onSubmit, isLoading }) => {
  const [name, setName] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthHour, setBirthHour] = useState('');
  const [birthMinute, setBirthMinute] = useState('');
  const [birthPlace, setBirthPlace] = useState('');

  // Dedução de gênero pelo nome (baseada em nomes comuns)
  const deduceGender = (name: string): 'masculine' | 'feminine' => {
    const lowerName = name.toLowerCase();
    const feminineEndings = ['a', 'ana', 'ina', 'lia', 'nia', 'cia', 'dra', 'ela', 'helen', 'rita', 'alice', 'maria', 'ana', 'bea', 'ana', 'elena', 'beatriz', 'cristina', 'denise', 'fernanda', 'gabriela', 'helena', 'isabel', 'joana', 'katia', 'lucia', 'monica', 'nadia', 'olivia', 'patricia', 'quira', 'rosana', 'sandra', 'tatiana', 'ursula', 'valeria', 'wanda', 'xuxa', 'yara', 'zilda'];
    const masculineEndings = ['o', 'ão', 'u', 'al', 'el', 'il', 'ol', 'ul', 'ar', 'er', 'ir', 'or', 'ur', 'es', 'is', 'os', 'us', 'el', 'iel', 'uel', 'uel', 'caio', 'henrique', 'lucas', 'paulo', 'roberto', 'francisco', 'fernando', 'gabriel', 'ricardo', 'daniel', 'eduardo', 'felipe', 'gustavo', 'hector', 'igor', 'joão', 'kleber', 'luis', 'marcelo', 'nicolas', 'oscar', 'pedro', 'rafael', 'samuel', 'thiago', 'vicente', 'wilson', 'xander', 'yago', 'zeca'];

    const isFeminine = feminineEndings.some(suffix => lowerName.endsWith(suffix));
    const isMasculine = masculineEndings.some(suffix => lowerName.endsWith(suffix));

    if (isFeminine && !isMasculine) return 'feminine';
    if (isMasculine && !isFeminine) return 'masculine';
    
    return 'feminine';
  };

  // Cálculo aprimorado do signo solar usando astronomia real
  const calculateSunSign = (day: number, month: number, year: number): { sign: string; degree: number } => {
    // Cálculo astronômico simplificado mas mais preciso
    const a = Math.floor((14 - month) / 12);
    const y = year - a;
    const m = month + 12 * a - 3;
    
    // Número do dia no ano (aproximado)
    const dayOfYear = Math.floor((153 * m - 4576) / 5) + day;
    
    // Posição do Sol em graus (aproximação astronômica)
    const sunLongitude = (dayOfYear * 360 / 365) + 80; // 80° é o equinócio vernal
    
    // Corrigir précessão (diferença de ~1,5° desde 1971)
    const correctedLongitude = sunLongitude - ((year - 1971) * 0.014); // ~0.5"/ano
    
    // Converter para signo
    let signIndex = Math.floor(correctedLongitude / 30);
    let degreeInSign = correctedLongitude % 30;
    
    if (signIndex < 0) signIndex += 12;
    if (degreeInSign < 0) degreeInSign += 30;
    
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    
    return { sign: signs[signIndex], degree: Math.round(degreeInSign * 10) / 10 };
  };

  // Cálculo simplificado do ascendente
  const calculateAscendant = (hour: number, minute: number, year: number): { sign: string; degree: number } => {
    // Simplificação baseada no tempo local
    const totalMinutes = hour * 60 + minute;
    // Cada 2 horas = 1 signo (aproximação)
    let signIndex = Math.floor((totalMinutes / 120) + 2) % 12; // +2 porque Áries sobe ao amanhecer
    
    // Correção para ano de nascimento
    signIndex += Math.floor((year - 1900) * 0.001) % 12;
    
    const degreeInSign = (totalMinutes / 120 * 30) % 30;
    
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    
    return { sign: signs[signIndex], degree: Math.round(degreeInSign * 10) / 10 };
  };

  // Cálculo da Lua (aproximado)
  const calculateMoonSign = (day: number, month: number, year: number): string => {
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    const dayOfYear = Math.floor((153 * (month > 2 ? month - 3 : month + 9) - 4576) / 5) + day;
    const moonPosition = (dayOfYear * 360 / 27) % 360; // Lua gira em ~27 dias
    const signIndex = Math.floor(moonPosition / 30);
    return signs[signIndex];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && birthDay && birthMonth && birthYear && birthHour && birthMinute && birthPlace) {
      const day = parseInt(birthDay);
      const month = parseInt(birthMonth);
      const year = parseInt(birthYear);
      const hour = parseInt(birthHour);
      const minute = parseInt(birthMinute);
      
      // Validar data e hora
      if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && 
          year >= 1900 && year <= new Date().getFullYear() &&
          hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
        
        const birthDate = new Date(year, month - 1, day, hour, minute);
        const gender = deduceGender(name);
        const sunSign = calculateSunSign(day, month, year);
        const ascendant = calculateAscendant(hour, minute, year);
        const moonSign = calculateMoonSign(day, month, year);
        
        onSubmit({ 
          name, 
          birthDate, 
          birthHour: hour,
          birthMinute: minute,
          birthPlace, 
          gender, 
          zodiacSign: `${sunSign.sign} ${sunSign.degree}°`,
          ascendant: `${ascendant.sign} ${ascendant.degree}°`,
          moonSign: moonSign
        });
      }
    }
  };

  const isFormValid = name && birthDay && birthMonth && birthYear && birthHour && birthMinute && birthPlace;
  const day = parseInt(birthDay);
  const month = parseInt(birthMonth);
  const year = parseInt(birthYear);
  const hour = parseInt(birthHour);
  const minute = parseInt(birthMinute);
  
  const showAstrologyPreview = day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-card border rounded-lg shadow-lg max-w-md mx-auto">
      <div className="text-center mb-6">
        <Info className="w-8 h-8 text-primary mx-auto mb-2" />
        <h3 className="text-xl font-semibold text-primary mb-2">Suas Informações Astrológicas</h3>
        <p className="text-sm text-muted-foreground">
          Para uma leitura personalizada completa, precisamos de suas informações precisas.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Nome Completo</Label>
        <Input
          id="name"
          type="text"
          placeholder="Digite seu nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Data de Nascimento</Label>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <Label htmlFor="day" className="text-xs text-muted-foreground">Dia</Label>
            <Input
              id="day"
              type="number"
              min="1"
              max="31"
              placeholder="20"
              value={birthDay}
              onChange={(e) => setBirthDay(e.target.value)}
              className="text-center"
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
              placeholder="01"
              value={birthMonth}
              onChange={(e) => setBirthMonth(e.target.value)}
              className="text-center"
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
              placeholder="1971"
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
              className="text-center"
              required
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Hora de Nascimento</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor="hour" className="text-xs text-muted-foreground">Hora</Label>
            <Input
              id="hour"
              type="number"
              min="0"
              max="23"
              placeholder="03"
              value={birthHour}
              onChange={(e) => setBirthHour(e.target.value)}
              className="text-center"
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
              placeholder="00"
              value={birthMinute}
              onChange={(e) => setBirthMinute(e.target.value)}
              className="text-center"
              required
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">💡 Se não souber a hora exata, use uma estimativa (ex: 12:00 para meio-dia)</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="birthPlace">Local de Nascimento (Cidade)</Label>
        <Input
          id="birthPlace"
          type="text"
          placeholder="Ex: Rio de Janeiro, RJ"
          value={birthPlace}
          onChange={(e) => setBirthPlace(e.target.value)}
          required
        />
      </div>

      {showAstrologyPreview && (
        <div className="p-4 bg-secondary/50 rounded-md space-y-2">
          <p className="text-sm font-semibold text-secondary-foreground">Pré-visualização Astrológica:</p>
          <p className="text-sm text-secondary-foreground">
            <strong>Sol:</strong> {calculateSunSign(day, month, year).sign} {calculateSunSign(day, month, year).degree}°
          </p>
          <p className="text-sm text-secondary-foreground">
            <strong>Lua:</strong> {calculateMoonSign(day, month, year)}
          </p>
          <p className="text-sm text-secondary-foreground">
            <strong>Ascendente:</strong> {calculateAscendant(hour, minute, year).sign} {calculateAscendant(hour, minute, year).degree}°
          </p>
        </div>
      )}

      <Button 
        type="submit" 
        className="w-full" 
        disabled={!isFormValid || isLoading}
      >
        {isLoading ? 'Processando...' : 'Gerar Mapa Astral'}
      </Button>
    </form>
  );
};

export default PersonalInfoForm;