import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar as CalendarIcon, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  birthPlace: string;
  gender: 'masculine' | 'feminine';
  zodiacSign: string;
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
    
    // Em caso de dúvida, padrão para feminino (mais comum em consultas de tarot)
    return 'feminine';
  };

  // Dedução do signo pela data de nascimento
  const getZodiacSign = (day: number, month: number): string => {
    if ((month == 3 && day >= 21) || (month == 4 && day <= 19)) return 'Áries';
    if ((month == 4 && day >= 20) || (month == 5 && day <= 20)) return 'Touro';
    if ((month == 5 && day >= 21) || (month == 6 && day <= 20)) return 'Gêmeos';
    if ((month == 6 && day >= 21) || (month == 7 && day <= 22)) return 'Câncer';
    if ((month == 7 && day >= 23) || (month == 8 && day <= 22)) return 'Leão';
    if ((month == 8 && day >= 23) || (month == 9 && day <= 22)) return 'Virgem';
    if ((month == 9 && day >= 23) || (month == 10 && day <= 22)) return 'Libra';
    if ((month == 10 && day >= 23) || (month == 11 && day <= 21)) return 'Escorpião';
    if ((month == 11 && day >= 22) || (month == 12 && day <= 21)) return 'Sagitário';
    if ((month == 12 && day >= 22) || (month == 1 && day <= 19)) return 'Capricórnio';
    if ((month == 1 && day >= 20) || (month == 2 && day <= 18)) return 'Aquário';
    if ((month == 2 && day >= 19) || (month == 3 && day <= 20)) return 'Peixes';
    
    return 'Indefinido';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && birthDay && birthMonth && birthYear && birthPlace) {
      const day = parseInt(birthDay);
      const month = parseInt(birthMonth);
      const year = parseInt(birthYear);
      
      // Validar data
      if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= new Date().getFullYear()) {
        const birthDate = new Date(year, month - 1, day); // month - 1 porque Date usa 0-based months
        const gender = deduceGender(name);
        const zodiacSign = getZodiacSign(day, month);
        onSubmit({ name, birthDate, birthPlace, gender, zodiacSign });
      }
    }
  };

  const isFormValid = name && birthDay && birthMonth && birthYear && birthPlace;
  const day = parseInt(birthDay);
  const month = parseInt(birthMonth);
  const showZodiacPreview = day >= 1 && day <= 31 && month >= 1 && month <= 12;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-card border rounded-lg shadow-lg max-w-md mx-auto">
      <div className="text-center mb-6">
        <Info className="w-8 h-8 text-primary mx-auto mb-2" />
        <h3 className="text-xl font-semibold text-primary mb-2">Suas Informações</h3>
        <p className="text-sm text-muted-foreground">
          Para uma leitura personalizada, forneça seus dados abaixo.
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
              placeholder="01"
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
              placeholder="03"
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
        <Label htmlFor="birthPlace">Local de Nascimento (Cidade)</Label>
        <Input
          id="birthPlace"
          type="text"
          placeholder="Ex: São Paulo, SP"
          value={birthPlace}
          onChange={(e) => setBirthPlace(e.target.value)}
          required
        />
      </div>

      {showZodiacPreview && (
        <div className="p-3 bg-secondary/50 rounded-md">
          <p className="text-sm text-secondary-foreground">
            <strong>Signo deduzido:</strong> {getZodiacSign(day, month)}
          </p>
        </div>
      )}

      <Button 
        type="submit" 
        className="w-full" 
        disabled={!isFormValid || isLoading}
      >
        {isLoading ? 'Processando...' : 'Começar Leitura'}
      </Button>
    </form>
  );
};

export default PersonalInfoForm;