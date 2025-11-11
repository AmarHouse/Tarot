import React from 'react';
import { useTarotDeck } from '@/hooks/use-tarot-deck';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Copy, Link } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { showSuccess, showError } from '@/utils/toast';

const GeneratedUrlsList: React.FC = () => {
  const { deck } = useTarotDeck();

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url)
      .then(() => showSuccess("URL copiada para a área de transferência!"))
      .catch(() => showError("Falha ao copiar URL."));
  };

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="text-xl flex items-center">
          <Link className="w-5 h-5 mr-2" />
          URLs de Imagem Atuais do Baralho ({deck.length} Cartas)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] w-full rounded-md border p-4">
          <ul className="space-y-3">
            {deck.map((card) => (
              <li key={card.id} className="flex justify-between items-center p-2 border-b last:border-b-0 hover:bg-muted/50 transition-colors">
                <div className="flex-grow min-w-0">
                  <p className="font-medium truncate">{card.name}</p>
                  <a 
                    href={card.image} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-blue-500 hover:underline truncate block"
                    title={card.image}
                  >
                    {card.image}
                  </a>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => handleCopy(card.image)}
                  className="ml-4 flex-shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </li>
            ))}
          </ul>
        </ScrollArea>
        <p className="text-sm text-muted-foreground mt-4">
          Esta lista reflete as URLs atualmente salvas no estado da aplicação. Se você gerou novas imagens, elas aparecerão aqui.
        </p>
      </CardContent>
    </Card>
  );
};

export default GeneratedUrlsList;