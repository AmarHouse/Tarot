import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Info } from 'lucide-react'; // Mantendo a importação caso seja necessário, mas não será usado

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

// URL da imagem do Oráculo
const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

// Coordenadas fixas para o Rio de Janeiro (referência padrão)
const RIO_LATITUDE = -22.9068; // Sul é negativo
const RIO_LONGITUDE = -43.1729; // Oeste é negativo

const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({ onSubmit, isLoading }) => {
  const [name, setName] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthHour, setBirthHour] = useState('');
  const [birthMinute, setBirthMinute] = useState('');
  const [birthPlace, setBirthPlace] = useState('');

  // Dedução de gênero pelo nome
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

  // Cálculo do Julian Day (JD)
  const calculateJulianDay = (year: number, month: number, day: number, hour: number, minute: number): number => {
    // UTC-3 (Brasília)
    const TIMEZONE_OFFSET_HOURS = 3; 
    const utcHour = hour + TIMEZONE_OFFSET_HOURS; 
    const totalHour = utcHour + minute / 60;
    
    let y = year;
    let m = month;
    
    if (m <= 2) {
      y = year - 1;
      m = month + 12;
    }
    
    const a = Math.floor(y / 100);
    const b = 2 - a + Math.floor(a / 4);
    
    // JD no meio-dia UTC
    const jd_noon = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
    
    // JD no momento exato (JD_noon + fração do dia)
    const jd = jd_noon + totalHour / 24;
    
    return jd;
  };

  // Cálculo do Greenwich Sidereal Time (GST) em graus
  const calculateGST = (JD: number): number => {
    const JD0 = Math.floor(JD - 0.5) + 0.5; // JD à meia-noite anterior
    const T = (JD0 - 2451545.0) / 36525;
    
    // GST em horas à meia-noite (0h UT)
    let GST_hours = 6.697374558 + 1.00273790935 * (JD - JD0) + (8640184.812866 / 3600) * T + (0.093104 / 3600) * T * T - (6.2e-6 / 3600) * T * T * T;
    
    // Converte para graus e normaliza
    let GST_degrees = (GST_hours * 15) % 360;
    if (GST_degrees < 0) GST_degrees += 360;
    
    return GST_degrees;
  };

  // Cálculo astronômico do signo solar
  const calculateSunSign = (day: number, month: number, year: number, hour: number, minute: number): { sign: string; degree: number } => {
    const JD = calculateJulianDay(year, month, day, hour, minute);
    
    const T = (JD - 2451545.0) / 36525;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    const M_rad = M * Math.PI / 180;
    const lambda = L0 + 1.915 * Math.sin(M_rad) + 0.020 * Math.sin(2 * M_rad);
    
    let lambdaNorm = lambda % 360;
    if (lambdaNorm < 0) lambdaNorm += 360;
    
    const signIndex = Math.floor(lambdaNorm / 30);
    const degreeInSign = lambdaNorm % 30;
    
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    
    return { sign: signs[signIndex], degree: Math.round(degreeInSign * 10) / 10 };
  };

  // Cálculo do ascendente - CORRIGIDO
  const calculateAscendant = (day: number, month: number, year: number, hour: number, minute: number): { sign: string; degree: number } => {
    const JD = calculateJulianDay(year, month, day, hour, minute);
    
    // 1. Calcular GST (em graus)
    const GST_degrees = calculateGST(JD);
    
    // 2. Calcular LST (Local Sidereal Time)
    // LST = GST + longitude (usando longitude do Rio de Janeiro como referência)
    let LST = (GST_degrees + RIO_LONGITUDE) % 360;
    if (LST < 0) LST += 360;
    
    // 3. Converter para radianos
    const LST_rad = LST * Math.PI / 180;
    const latitude_rad = RIO_LATITUDE * Math.PI / 180;
    
    // 4. Obliquidade da Eclíptica (epsilon)
    const epsilon = 23.439 * Math.PI / 180;
    
    // 5. Fórmula do ascendente
    const num = Math.sin(LST_rad) * Math.cos(epsilon) - Math.tan(latitude_rad) * Math.sin(epsilon);
    const den = Math.cos(LST_rad);
    
    let ascendantRadians = Math.atan2(num, den);
    
    // 6. Converter para graus e normalizar
    let ascendantDegrees = ascendantRadians * 180 / Math.PI;
    if (ascendantDegrees < 0) ascendantDegrees += 360;
    
    // 7. Determinar signo
    const signIndex = Math.floor(ascendantDegrees / 30);
    const degreeInSign = ascendantDegrees % 30;
    
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    
    return { 
      sign: signs[signIndex], 
      degree: Math.round(degreeInSign * 10) / 10
    };
  };

  // Cálculo da Lua
  const calculateMoonSign = (day: number, month: number, year: number, hour: number, minute: number): string => {
    const JD = calculateJulianDay(year, month, day, hour, minute);
    const T = (JD - 2451545.0) / 36525;
    const L = 218.3164591 + 481267.88134236 * T - 0.0013268 * T * T + T * T * T / 538841 - T * T * T * T / 65194000;
    let lunarLongitude = L % 360;
    if (lunarLongitude < 0) lunarLongitude += 360;
    
    const signIndex = Math.floor(lunarLongitude / 30);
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
      
      if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && 
          year >= 1900 && year <= new Date().getFullYear() &&
          hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
        
        const birthDate = new Date(year, month - 1, day, hour, minute);
        const gender = deduceGender(name);
        const sunSign = calculateSunSign(day, month, year, hour, minute);
        const ascendant = calculateAscendant(day, month, year, hour, minute);
        const moonSign = calculateMoonSign(day, month, year, hour, minute);
        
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
        <p className="text-xs text-muted-foreground">
          *O cálculo do Ascendente usa a longitude do Rio de Janeiro como referência padrão.
        </p>
      </div>

      {showAstrologyPreview && (
        <div className="p-4 bg-secondary border border-primary/50 rounded-md space-y-2">
          <p className="text-sm font-semibold text-primary">Pré-visualização Astrológica:</p>
          <p className="text-sm text-secondary-foreground">
            <strong>Sol:</strong> {calculateSunSign(day, month, year, hour, minute).sign} {calculateSunSign(day, month, year, hour, minute).degree}°
          </p>
          <p className="text-sm text-secondary-foreground">
            <strong>Lua:</strong> {calculateMoonSign(day, month, year, hour, minute)}
          </p>
          <p className="text-sm text-secondary-foreground">
            <strong>Ascendente:</strong> {calculateAscendant(day, month, year, hour, minute).sign} {calculateAscendant(day, month, year, hour, minute).degree}°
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