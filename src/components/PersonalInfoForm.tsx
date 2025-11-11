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

  // Cálculo direto do signo solar baseado nas datas tradicionais do zodíaco
  const calculateSunSign = (day: number, month: number, year: number): { sign: string; degree: number } => {
    // Datas de início dos signos (considerando leve precessão)
    const signRanges = [
      { start: { month: 1, day: 20 }, end: { month: 2, day: 18 }, sign: 'Aquário' },
      { start: { month: 2, day: 19 }, end: { month: 3, day: 20 }, sign: 'Peixes' },
      { start: { month: 3, day: 21 }, end: { month: 4, day: 19 }, sign: 'Áries' },
      { start: { month: 4, day: 20 }, end: { month: 5, day: 20 }, sign: 'Touro' },
      { start: { month: 5, day: 21 }, end: { month: 6, day: 20 }, sign: 'Gêmeos' },
      { start: { month: 6, day: 21 }, end: { month: 7, day: 22 }, sign: 'Câncer' },
      { start: { month: 7, day: 23 }, end: { month: 8, day: 22 }, sign: 'Leão' },
      { start: { month: 8, day: 23 }, end: { month: 9, day: 22 }, sign: 'Virgem' },
      { start: { month: 9, day: 23 }, end: { month: 10, day: 22 }, sign: 'Libra' },
      { start: { month: 10, day: 23 }, end: { month: 11, day: 21 }, sign: 'Escorpião' },
      { start: { month: 11, day: 22 }, end: { month: 12, day: 21 }, sign: 'Sagitário' },
      { start: { month: 12, day: 22 }, end: { month: 1, day: 19 }, sign: 'Capricórnio' }
    ];

    let sign = 'Áries'; // padrão
    let degree = 0;

    for (const range of signRanges) {
      const startDate = new Date(year, range.start.month - 1, range.start.day);
      const endDate = new Date(year, range.end.month - 1, range.end.day);
      const currentDate = new Date(year, month - 1, day);

      if (range.start.month <= range.end.month) {
        // Mesma data no mesmo ano
        if (currentDate >= startDate && currentDate <= endDate) {
          sign = range.sign;
          // Calcular grau aproximado baseado na posição dentro do signo
          const daysInRange = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
          const daysPassed = (currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
          degree = Math.round((daysPassed / daysInRange) * 30);
          break;
        }
      } else {
        // Range que cruza o final do ano
        if ((currentDate >= startDate) || (currentDate <= endDate)) {
          sign = range.sign;
          if (currentDate >= startDate) {
            const daysInRange = (new Date(year + 1, range.end.month - 1, range.end.day).getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
            const daysPassed = (currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
            degree = Math.round((daysPassed / daysInRange) * 30);
          } else {
            const startDaysInYear = (new Date(year, 11, 31).getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
            const endDaysInYear = (endDate.getTime() - new Date(year, 0, 0).getTime()) / (1000 * 60 * 60 * 24);
            const totalDays = startDaysInYear + endDaysInYear;
            const currentDays = (new Date(year, 11, 31).getTime() - new Date(year, 0, 0).getTime()) / (1000 * 60 * 60 * 24) + currentDate.getDate();
            const daysPassed = startDaysInYear + (currentDate.getTime() - new Date(year, 0, 0).getTime()) / (1000 * 60 * 60 * 24);
            degree = Math.round((daysPassed / totalDays) * 30);
          }
          break;
        }
      }
    }

    return { sign, degree };
  };

  // Cálculo simplificado do ascendente baseado no horário
  const calculateAscendant = (hour: number, minute: number, year: number): { sign: string; degree: number } => {
    // Cada 2 horas = 1 signo (baseado no movimento da Terra)
    const totalMinutes = hour * 60 + minute;
    
    // Ajustar para que Áries corresponda ao amanhecer (~6h)
    let signIndex = Math.floor(((totalMinutes - 360) / 120) + 1) % 12;
    if (signIndex < 0) signIndex += 12;
    
    // Correção para ano de nascimento (précessão leve)
    signIndex += Math.floor((year - 1970) * 0.001) % 12;
    
    const degreeInSign = ((totalMinutes % 120) / 120) * 30;
    
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    
    return { sign: signs[signIndex], degree: Math.round(degreeInSign * 10) / 10 };
  };

  // Cálculo da Lua (aproximado mas funcional)
  const calculateMoonSign = (day: number, month: number, year: number): string => {
    // A Lua completa um ciclo em ~27.3 dias
    // Calculando uma posição aproximada
    const dayOfYear = day + (month > 1 ? [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].slice(0, month - 1).reduce((a, b) => a + b, 0) : 0);
    const moonPosition = (dayOfYear * 360 / 27.3) % 360;
    const signIndex = Math.floor(moonPosition / 30);
    
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    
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