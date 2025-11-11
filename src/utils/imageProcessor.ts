/**
 * Adiciona o nome da carta e o número sobre um blob de imagem usando a API Canvas.
 * @param imageBlob O Blob da imagem gerada pela IA.
 * @param cardName O nome da carta em português (ex: 'O Louco').
 * @param cardNumber O número da carta (ex: 0, 1, 14).
 * @returns Uma Promise que resolve para um novo Blob da imagem com o texto adicionado.
 */
export function addTextToImage(imageBlob: Blob, cardName: string, cardNumber: number | undefined): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(imageBlob);

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          return reject(new Error("Falha ao obter contexto 2D do canvas."));
        }

        // Definir dimensões do canvas para as dimensões da imagem
        canvas.width = img.width;
        canvas.height = img.height;

        // 1. Desenhar a imagem original
        ctx.drawImage(img, 0, 0, img.width, img.height);

        // 2. Configurar o estilo do texto
        const fontSize = Math.floor(img.height * 0.05); // 5% da altura
        const fontStyle = 'bold';
        const fontFamily = 'serif'; // Fonte mística
        
        ctx.font = `${fontStyle} ${fontSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Cor do texto: Branco com sombra preta para contraste
        ctx.fillStyle = 'white';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        // 3. Adicionar o nome da carta (Português)
        const text = cardName.toUpperCase();
        const x = img.width / 2;
        const y = img.height - (fontSize * 1.5); // Posição próxima à base

        ctx.fillText(text, x, y);
        
        // 4. Adicionar o número da carta (se existir)
        if (cardNumber !== undefined) {
            const numberText = cardNumber.toString().padStart(2, '0');
            const numberFontSize = Math.floor(img.height * 0.08); // Maior
            
            ctx.font = `bold ${numberFontSize}px sans-serif`;
            ctx.fillStyle = 'gold';
            ctx.shadowColor = 'rgba(0, 0, 0, 1)';
            ctx.shadowBlur = 8;
            
            // Posição no canto superior esquerdo
            const numberX = numberFontSize * 0.8;
            const numberY = numberFontSize * 1.2;
            
            ctx.fillText(numberText, numberX, numberY);
        }


        // 5. Exportar o canvas como um novo Blob
        canvas.toBlob((blob) => {
          if (blob) {
            URL.revokeObjectURL(url); // Limpar a URL temporária
            resolve(blob);
          } else {
            reject(new Error("Falha ao converter canvas para Blob."));
          }
        }, 'image/jpeg', 0.9); // Qualidade JPEG 90%

      } catch (error) {
        reject(error);
      }
    };

    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(new Error(`Falha ao carregar imagem para processamento: ${e}`));
    };

    img.src = url;
  });
}