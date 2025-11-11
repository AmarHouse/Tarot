/**
 * Decodifica um Blob de áudio (MP3) em um AudioBuffer.
 * @param audioBlob O Blob de áudio.
 * @returns Uma Promise que resolve para o AudioBuffer.
 */
function decodeAudioBlob(audioBlob: Blob): Promise<AudioBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    // @ts-ignore
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    reader.onload = () => {
      audioContext.decodeAudioData(reader.result as ArrayBuffer, resolve, reject);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(audioBlob);
  });
}

/**
 * Concatena múltiplos AudioBuffers em um único AudioBuffer.
 * @param buffers Array de AudioBuffers.
 * @param sampleRate A taxa de amostragem (deve ser a mesma para todos).
 * @returns Um único AudioBuffer concatenado.
 */
function concatenateAudioBuffers(buffers: AudioBuffer[], sampleRate: number): AudioBuffer {
  if (buffers.length === 0) {
    throw new Error("Nenhum buffer de áudio para concatenar.");
  }

  // @ts-ignore
  const audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate });
  
  // Calcula o comprimento total
  const totalLength = buffers.reduce((sum, buffer) => sum + buffer.length, 0);

  const outputBuffer = audioContext.createBuffer(
    buffers[0].numberOfChannels,
    totalLength,
    sampleRate
  );

  // Copia os dados de cada buffer para o buffer de saída
  let offset = 0;
  for (const buffer of buffers) {
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      outputBuffer.copyToChannel(buffer.getChannelData(channel), channel, offset);
    }
    offset += buffer.length;
  }

  return outputBuffer;
}

/**
 * Escreve o cabeçalho WAV.
 * @param view DataView para escrever.
 * @param offset O deslocamento inicial.
 * @param string A string a ser escrita.
 */
function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Codifica um AudioBuffer em um Blob WAV.
 * @param audioBuffer O AudioBuffer a ser codificado.
 * @returns O Blob WAV.
 */
function encodeToWav(audioBuffer: AudioBuffer): Blob {
  const numberOfChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  
  const buffer = audioBuffer.getChannelData(0);
  const bufferLength = audioBuffer.length;
  const dataLength = bufferLength * numberOfChannels * (bitDepth / 8);
  const fileLength = 44 + dataLength; // 44 bytes para o cabeçalho

  const output = new DataView(new ArrayBuffer(fileLength));
  
  // RIFF chunk
  writeString(output, 0, 'RIFF');
  output.setUint32(4, fileLength - 8, true);
  writeString(output, 8, 'WAVE');

  // FMT chunk
  writeString(output, 12, 'fmt ');
  output.setUint32(16, 16, true); // Sub-chunk size (16 para PCM)
  output.setUint16(20, format, true); // Audio format (1 para PCM)
  output.setUint16(22, numberOfChannels, true);
  output.setUint32(24, sampleRate, true);
  output.setUint32(28, sampleRate * numberOfChannels * (bitDepth / 8), true); // Byte rate
  output.setUint16(32, numberOfChannels * (bitDepth / 8), true); // Block align
  output.setUint16(34, bitDepth, true); // Bit depth

  // DATA chunk
  writeString(output, 36, 'data');
  output.setUint32(40, dataLength, true);

  // Escrever dados de áudio (intercalados se estéreo)
  let offset = 44;
  const volume = 32767; // 2^15 - 1 (para 16-bit)
  
  for (let i = 0; i < bufferLength; i++) {
    for (let channel = 0; channel < numberOfChannels; channel++) {
      const sample = audioBuffer.getChannelData(channel).at(i) || 0;
      // Converte float para Int16
      const int16Sample = Math.max(-1, Math.min(1, sample)) * volume;
      output.setInt16(offset, int16Sample, true);
      offset += 2;
    }
  }

  return new Blob([output], { type: 'audio/wav' });
}

/**
 * Processa uma lista de Blobs de áudio (MP3s individuais) em um único Blob WAV concatenado.
 * @param audioBlobs Array de Blobs de áudio (MP3).
 * @returns Uma Promise que resolve para o Blob WAV final.
 */
export async function processAndConcatenateAudio(audioBlobs: Blob[]): Promise<Blob> {
  if (audioBlobs.length === 0) {
    throw new Error("Nenhum áudio fornecido para processamento.");
  }

  // 1. Decodificar todos os Blobs em AudioBuffers
  const buffers = await Promise.all(audioBlobs.map(decodeAudioBlob));
  
  // Assumimos que todos têm a mesma taxa de amostragem (Pollinations garante isso)
  const sampleRate = buffers[0].sampleRate;

  // 2. Concatenar os AudioBuffers
  const concatenatedBuffer = concatenateAudioBuffers(buffers, sampleRate);

  // 3. Codificar o AudioBuffer concatenado em WAV
  const wavBlob = encodeToWav(concatenatedBuffer);

  return wavBlob;
}