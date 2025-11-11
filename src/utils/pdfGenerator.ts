import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * Gera um PDF a partir de um elemento HTML e o baixa.
 * @param elementId O ID do elemento HTML a ser capturado.
 * @param filename O nome do arquivo PDF.
 */
export async function downloadReadingAsPDF(elementId: string, filename: string) {
  const input = document.getElementById(elementId);
  
  if (!input) {
    throw new Error(`Elemento com ID '${elementId}' não encontrado.`);
  }

  // 1. Capturar o conteúdo HTML como Canvas
  const canvas = await html2canvas(input, {
    scale: 2, // Aumenta a resolução para melhor qualidade no PDF
    useCORS: true, // Permite carregar imagens de URLs externas (ImgBB, etc.)
    logging: false,
  });

  const imgData = canvas.toDataURL('image/jpeg', 1.0);
  
  // Dimensões A4 em mm
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  
  // Calcular a altura da imagem no PDF mantendo a proporção
  const imgHeight = (canvas.height * pdfWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;

  // 2. Adicionar a primeira página
  pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight);
  heightLeft -= pdfHeight;

  // 3. Adicionar páginas adicionais se o conteúdo for maior que A4
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;
  }

  // 4. Baixar o PDF
  pdf.save(filename);
}