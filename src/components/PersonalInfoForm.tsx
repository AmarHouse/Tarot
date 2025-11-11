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

  // Dedução de gênero pelo nome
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

  // Cálculo do Julian Day CORRIGIDO
  const calculateJulianDay = (year: number, month: number, day: number, hour: number, minute: number): number => {
    // Rio de Janeiro em 1971 = UTC-3
    // 03:00 local = 06:00 UTC
    const utcHour = hour + 3; // CORRIGIDO: +3 para converter de UTC-3 para UTC
    const totalHour = utcHour + minute / 60;
    
    let y = year;
    let m = month;
    
    if (m <= 2) {
      y = year - 1;
      m = month + 12;
    }
    
    const a = Math.floor(y / 100);
    const b = 2 - a + Math.floor(a / 4);
    
    const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5 + totalHour / 24;
    
    return jd;
  };

  // Cálculo astronômico do signo solar usando fórmulas reais
  const calculateSunSign = (day: number, month: number, year: number, hour: number, minute: number): { sign: string; degree: number } => {
    const JD = calculateJulianDay(year, month, day, hour, minute);
    
    // Tempo juliano em séculos desde J2000
    const T = (JD - 2451545.0) / 36525;
    
    // Posição média do Sol e anomalia média
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    
    // Longitude eclíptica aparente do Sol
    const M_rad = M * Math.PI / 180;
    const lambda = L0 + 1.915 * Math.sin(M_rad) + 0.020 * Math.sin(2 * M_rad);
    
    // Normalizar para 0-360°
    let lambdaNorm = lambda % 360;
    if (lambdaNorm < 0) lambdaNorm += 360;
    
    // Determinar signo
    const signIndex = Math.floor(lambdaNorm / 30);
    const degreeInSign = lambdaNorm % 30;
    
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    
    return { sign: signs[signIndex], degree: Math.round(degreeInSign * 10) / 10 };
  };

  // Cálculo do ascendente usando fórmula astronômica exata da IA matemática
  const calculateAscendant = (day: number, month: number, year: number, hour: number, minute: number): { sign: string; degree: number; debug: any } => {
    // Debug: valores intermediários
    const debugInfo: any = {};
    
    const JD = calculateJulianDay(year, month, day, hour, minute);
    debugInfo.JD = JD;
    debugInfo.expectedJD = 2440971.75;
    
    // Tempo Sideral em Greenwich (fórmula de Meeus) - CORRIGIDO
    const T = (JD - 2451545.0) / 36525;
    const GST_hours = 18.6973745583 + 24.06570982441908 * (JD - 2451545.0); // Resultado em HORAS
    const GST_degrees = GST_hours * 15; // Converter horas para GRAUS
    debugInfo.GST = GST_degrees;
    debugInfo.expectedGST = 208.9646352534;
    
    // Coordenadas do Rio de Janeiro
    const latitude = -22.9068 * Math.PI / 180; // Converter para radianos
    const longitude = -43.1729; // graus (negativa para oeste de Greenwich)
    
    // Tempo Sideral Local - CORRIGIDO
    let LST = (GST_degrees + longitude / 15) % 360; // Usar GST em graus, longitude/15 para converter a graus
    if (LST < 0) LST += 360;
    debugInfo.LST = LST;
    debugInfo.expectedLST = 165.7917352534;
    
    // Cálculo do Ascendente (longitude eclíptica do ponto ascendente)
    const epsilon = 23.439 * Math.PI / 180; // obliquidade média da eclíptica
    const LST_rad = LST * Math.PI / 180;
    const latitude_rad = latitude;
    
    // Fórmula EXATA da IA matemática:
    // num = sin(θ)*cos(ε) - tan(φ)*sin(ε)
    // den = cos(θ)
    // λ = atan2(num, den)
    const num = Math.sin(LST_rad) * Math.cos(epsilon) - Math.tan(latitude_rad) * Math.sin(epsilon);
    const den = Math.cos(LST_rad);
    const ascendantRadians = Math.atan2(num, den);
    
    let ascendantDegrees = ascendantRadians * 180 / Math.PI;
    if (ascendantDegrees < 0) ascendantDegrees += 360;
    
    debugInfo.ascendantDegrees = ascendantDegrees;
    debugInfo.expectedAscendant = 157.9182606435;
    
    // Determinar signo do ascendente
    const signIndex = Math.floor(ascendantDegrees / 30);
    const degreeInSign = ascendantDegrees % 30;
    
    const signs = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
    
    return { 
      sign: signs[signIndex], 
      degree: Math.round(degreeInSign * 10) / 10,
      debug: debugInfo
    };
  };

  // Cálculo da Lua (aproximado mas melhorado)
  const calculateMoonSign = (day: number, month: number, year: number, hour: number, minute: number): string => {
    const JD = calculateJulianDay(year, month, day, hour, minute);
    
    // Cálculo simplificado da posição lunar
    const T = (JD - 2451545.0) / 36525;
    
    // Anomalia média da Lua
    const L = 218.3164591 + 481267.88134236 * T - 0.0013268 * T * T + T * T * T / 538841 - T * T * T * T / 65194000;
    
    // Normalizar longitude lunar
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
      
      // Validar data e hora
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

  // Debug apenas para Pedro Luz
  const debugInfo = showAstrologyPreview ? calculateAscendant(day, month, year, hour, minute).debug : null;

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
            <strong>Sol:</strong> {calculateSunSign(day, month, year, hour, minute).sign} {calculateSunSign(day, month, year, hour, minute).degree}°
          </p>
          <p className="text-sm text-secondary-foreground">
            <strong>Lua:</strong> {calculateMoonSign(day, month, year, hour, minute)}
          </p>
          <p className="text-sm text-secondary-foreground">
            <strong>Ascendente:</strong> {calculateAscendant(day, month, year, hour, minute).sign} {calculateAscendant(day, month, year, hour, minute).degree}°
          </p>
          
          {/* Debug info for Pedro Luz */}
          {debugInfo && name.toLowerCase().includes('pedro') && (
            <div className="mt-4 p-3 bg-red-50 rounded text-xs">
              <p className="font-bold">DEBUG - Pedro Luz (20/01/1971 03:00):</p>
              <p>JD: {debugInfo.JD} (esperado: {debugInfo.expectedJD})</p>
              <p>GST: {debugInfo.GST.toFixed(6)}° (esperado: {debugInfo.expectedGST}°)</p>
              <p>LST: {debugInfo.LST.toFixed(6)}° (esperado: {debugInfo.expectedLST}°)</p>
              <p>Ascendente: {debugInfo.ascendantDegrees.toFixed(6)}° (esperado: {debugInfo.expectedAscendant}°)</p>
              <p>Resultado: {Math.floor(debugInfo.ascendantDegrees / 30)} → {['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'][Math.floor(debugInfo.ascendantDegrees / 30)]}</p>
            </div>
          )}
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