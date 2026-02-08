import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { showError } from '@/utils/toast';
import { Loader2 } from 'lucide-react';

export interface PersonalInfo {
  name: string;
  birthDate: Date | null;
  gender: 'masculine' | 'feminine';
  birthPlace: string;
}

interface PersonalInfoFormProps {
  onSubmit: (info: PersonalInfo) => void;
  isLoading: boolean;
}

const ORACLE_IMAGE_URL = "https://i.ibb.co/s9rsznYx/advertising-square-post-1762896868484.jpg";

const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({ onSubmit, isLoading }) => {
  const [name, setName] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthPlace, setBirthPlace] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !birthDay || !birthMonth || !birthYear || !birthPlace) {
      showError("Por favor, preencha todos os campos (Nome, Data e Local de Nascimento).");
      return;
    }

    const day = parseInt(birthDay);
    const month = parseInt(birthMonth);
    const year = parseInt(birthYear);

    if (isNaN(day) || isNaN(month) || isNaN(year) || 
        day < 1 || day > 31 || month < 1 || month > 12 || 
        year < 1900 || year > new Date().getFullYear()) {
      showError("Valores de data inválidos.");
      return;
    }

    setIsProcessing(true);
    try {
      const birthDate = new Date(year, month - 1, day);
      // Gênero fixo como 'feminine' - a IA fará a análise completa sem viés
      onSubmit({
        name,
        birthDate,
        gender: 'feminine', // Valor padrão, IA fará análise completa
        birthPlace,
      });
    } catch (error) {
      console.error("Erro ao processar dados:", error);
      showError(`Falha ao processar dados.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const isDateValid = parseInt(birthDay) >= 1 && parseInt(birthDay) <= 31 && 
                      parseInt(birthMonth) >= 1 && parseInt(birthMonth) <= 12 && 
                      parseInt(birthYear) >= 1900 && parseInt(birthYear) <= new Date().getFullYear();
  
  const isFormValid = name && isDateValid && birthPlace;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-8 bg-card border border-primary/30 rounded-xl shadow-2xl max-w-md mx-auto">
      <div className="text-center mb-6">
        <img src={ORACLE_IMAGE_URL} alt="Oráculo" className="w-20 h-20 rounded-full object-cover mx-auto mb-4 border-4 border-primary shadow-lg oracle-pulse-animation" />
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