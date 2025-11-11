import React from 'react';
import { Card, tarotDeck } from '@/data/tarotDeck';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card as ShadCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Image as ImageIcon, Upload } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';

// Estado local para simular o gerenciamento de cartas
interface CardManagementState {
  [id: string]: {
    prompt: string;
    imageUrl: string;
    isGenerating: boolean;
  };
}

const Admin: React.FC = () => {
  const [cardStates, setCardStates] = React.useState<CardManagementState>(() => {
    const initialState: CardManagementState = {};
    tarotDeck.forEach(card => {
      initialState[card.id] = {
        prompt: `Tarot card: ${card.name}, Rider-Waite style, mystical, detailed, high resolution.`,
        imageUrl: card.image,
        isGenerating: false,
      };
    });
    return initialState;
  });

  const [globalPrompt, setGlobalPrompt] = React.useState('Tarot card, Rider-Waite style, mystical, detailed, high resolution.');

  // Função simulada para gerar imagem (usando Pollinations.AI)
  const generateImage = async (card: Card) => {
    setCardStates(prev => ({
      ...prev,
      [card.id]: { ...prev[card.id], isGenerating: true }
    }));

    const currentPrompt = cardStates[card.id].prompt;
    
    // Parâmetros da API de Imagem da Pollinations
    const width = 300;
    const height = 450;
    const seed = Math.floor(Math.random() * 10000);
    const model = 'flux'; 

    const imageUrl = `https://pollinations.ai/p/${encodeURIComponent(currentPrompt)}?width=${width}&height=${height}&seed=${seed}&model=${model}`;

    try {
      // Simulação de upload para ImgBB (na vida real, isso seria feito no backend)
      // Aqui, apenas usamos a URL gerada pela Pollinations
      await new Promise(resolve => setTimeout(resolve, 3000)); // Simula tempo de geração
      
      setCardStates(prev => ({
        ...prev,
        [card.id]: { 
          ...prev[card.id], 
          imageUrl: imageUrl, // Usamos a URL da Pollinations diretamente
          isGenerating: false 
        }
      }));
      showSuccess(`Imagem para ${card.name} gerada com sucesso!`);
    } catch (error) {
      console.error("Erro ao gerar imagem:", error);
      showError(`Falha ao gerar imagem para ${card.name}.`);
      setCardStates(prev => ({
        ...prev,
        [card.id]: { ...prev[card.id], isGenerating: false }
      }));
    }
  };

  // Função simulada para salvar todas as URLs (na vida real, salvaria no banco de dados)
  const saveAllUrls = () => {
    // Na aplicação real, você enviaria `cardStates` para um backend para atualizar o banco de dados
    // e, consequentemente, o arquivo `tarotDeck.ts` seria atualizado.
    console.log("Salvando todas as URLs (Simulação):", cardStates);
    showSuccess("Todas as URLs foram salvas (simulação).");
  };

  const handlePromptChange = (id: string, value: string) => {
    setCardStates(prev => ({
      ...prev,
      [id]: { ...prev[id], prompt: value }
    }));
  };

  const applyGlobalPrompt = () => {
    setCardStates(prev => {
      const newState = { ...prev };
      tarotDeck.forEach(card => {
        newState[card.id] = { 
          ...newState[card.id], 
          prompt: globalPrompt 
        };
      });
      return newState;
    });
    showSuccess("Prompt global aplicado a todas as cartas.");
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-primary">Administração do Oráculo de Tarô</h1>
      
      <div className="mb-8 p-4 border rounded-lg bg-secondary/50">
        <h2 className="text-xl font-semibold mb-3">Configuração Global de Imagem</h2>
        <div className="flex space-x-2 mb-4">
          <Input
            placeholder="Prompt base para todas as cartas..."
            value={globalPrompt}
            onChange={(e) => setGlobalPrompt(e.target.value)}
            className="flex-grow"
          />
          <Button onClick={applyGlobalPrompt} variant="outline">
            Aplicar a Todos
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Use o prompt global para definir o estilo visual de todo o baralho (ex: "Estilo Art Nouveau, cores vibrantes").
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {tarotDeck.map((card) => {
          const state = cardStates[card.id];
          if (!state) return null;

          return (
            <ShadCard key={card.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg">{card.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{card.arcana} - {card.suit || 'N/A'}</p>
              </CardHeader>
              <CardContent className="flex-grow space-y-4">
                <div className="relative w-full aspect-[2/3] bg-gray-100 dark:bg-gray-800 rounded-md overflow-hidden">
                  {state.isGenerating ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <Loader2 className="w-8 h-8 animate-spin text-white" />
                    </div>
                  ) : (
                    <img 
                      src={state.imageUrl} 
                      alt={card.name} 
                      className="w-full h-full object-cover" 
                    />
                  )}
                </div>
                
                <Textarea
                  value={state.prompt}
                  onChange={(e) => handlePromptChange(card.id, e.target.value)}
                  rows={3}
                  placeholder="Prompt de geração de imagem..."
                />
                
                <Button 
                  onClick={() => generateImage(card)} 
                  className="w-full"
                  disabled={state.isGenerating}
                >
                  {state.isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Gerando...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Gerar Imagem (Pollinations)
                    </>
                  )}
                </Button>
              </CardContent>
            </ShadCard>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <Button onClick={saveAllUrls} size="lg" className="bg-green-600 hover:bg-green-700">
          <Upload className="w-5 h-5 mr-2" />
          Salvar Todas as URLs (Simulação)
        </Button>
        <p className="text-sm text-muted-foreground mt-2">
          Na produção, este botão enviaria as novas URLs para o ImgBB e atualizaria o banco de dados.
        </p>
      </div>
    </div>
  );
};

export default Admin;