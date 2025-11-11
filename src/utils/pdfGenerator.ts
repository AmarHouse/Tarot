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
  const pdf = new jsPDF('p', 'mm', 'a4');
  
  const imgWidth = 210; // A4 width in mm
  const pageHeight = 297; // A4 height in mm
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;

  // 2. Adicionar a primeira página
  pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  // 3. Adicionar páginas adicionais se o conteúdo for maior que A4
  while (heightLeft >= 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  // 4. Baixar o PDF
  pdf.save(filename);
}