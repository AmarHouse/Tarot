import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Zap } from 'lucide-react';
import { fetchAstrologicalData, AstroData } from '@/utils/api';
import { showSuccess, showError } from '@/utils/toast';

const AstrologyTestForm: React.FC = () => {
  const [birthDay, setBirthDay] = useState('20');
  const [birthMonth, setBirthMonth] = useState('1');
  const [birthYear, setBirthYear] = useState('1971');
  const [birthHour, setBirthHour] = useState('3');
  const [birthMinute, setBirthMinute] = useState('0');
  const [birthPlace, setBirthPlace] = useState('Rio de Janeiro');
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AstroData | null>(null);

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Validação de campos vazios (strings)
    if (!birthDay || !birthMonth || !birthYear || !birthHour || !birthMinute || !birthPlace) {
        showError("Preencha todos os campos de nascimento.");
        return;
    }
    
    // 2. Conversão para números
    const day = parseInt(birthDay);
    const month = parseInt(birthMonth);
    const year = parseInt(birthYear);
    const hour = parseInt(birthHour);
    const minute = parseInt(birthMinute);

    // 3. Validação de números válidos (evita NaN)
    if (isNaN(day) || isNaN(month) || isNaN(year) || isNaN(hour) || isNaN(minute)) {
        showError("Valores de data/hora inválidos.");
        return;
    }

    setIsLoading(true);
    setResult(null);

    try {
        // Agora a função fetchAstrologicalData usa o birthPlace para geocodificação
        const astroData = await fetchAstrologicalData(
            day,
            month,
            year,
            hour,
            minute,
            birthPlace
        );
        
        setResult(astroData);
        showSuccess("Cálculo Astrológico realizado com sucesso!");

    } catch (error) {
        console.error("Erro ao testar API Astrológica:", error);
        showError(`Falha no cálculo astrológico. Verifique o console. Erro: ${error instanceof Error ? error.message : 'Desconhecido'}`);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card className="mt-8 border-primary/50">
      <CardHeader>
        <CardTitle className="text-xl flex items-center text-primary">
          <Zap className="w-5 h-5 mr-2" />
          Teste da API Astrológica (FreeAstrologyAPI)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleTest} className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label htmlFor="test-day" className="text-xs text-muted-foreground">Dia</Label>
              <Input id="test-day" type="number" value={birthDay} onChange={(e) => setBirthDay(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="test-month" className="text-xs text-muted-foreground">Mês</Label>
              <Input id="test-month" type="number" value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="test-year" className="text-xs text-muted-foreground">Ano</Label>
              <Input id="test-year" type="number" value={birthYear} onChange={(e) => setBirthYear(e.target.value)} required />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="test-hour" className="text-xs text-muted-foreground">Hora</Label>
              <Input id="test-hour" type="number" value={birthHour} onChange={(e) => setBirthHour(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="test-minute" className="text-xs text-muted-foreground">Minuto</Label>
              <Input id="test-minute" type="number" value={birthMinute} onChange={(e) => setBirthMinute(e.target.value)} required />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="test-place" className="text-xs text-muted-foreground">Local de Nascimento (Cidade)</Label>
            <Input id="test-place" type="text" value={birthPlace} onChange={(e) => setBirthPlace(e.target.value)} required />
            <p className="text-xs text-muted-foreground">
                *O local é usado para calcular a Latitude, Longitude e Fuso Horário.
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Calculando...
              </>
            ) : (
              "Testar Cálculo Astrológico"
            )}
          </Button>
        </form>

        {result && (
          <div className="mt-6 p-4 bg-secondary rounded-md border border-primary/50">
            <h4 className="font-semibold text-primary mb-2">Resultado da API:</h4>
            <p>☀️ Sol: <span className="font-bold">{result.zodiacSign}</span></p>
            <p>🌙 Lua: <span className="font-bold">{result.moonSign}</span></p>
            <p>⬆️ Ascendente: <span className="font-bold">{result.ascendant}</span></p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AstrologyTestForm;