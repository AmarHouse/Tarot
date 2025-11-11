// Importa a biblioteca lamejs
import * as Lamejs from 'lamejs';

// Define global constants required by lamejs if running in a module environment
if (typeof window !== 'undefined') {
    // 1. Define MPEGMode
    if (typeof (window as any).MPEGMode === 'undefined') {
        (window as any).MPEGMode = {
            STEREO: 3,
            MONO: 1,
        };
    }
    
    // 2. Define Lame (o objeto principal)
    if (typeof (window as any).Lame === 'undefined') {
        (window as any).Lame = Lamejs;
    }

    // 3. Define BitStream (necessário para a codificação interna)
    if (typeof (window as any).BitStream === 'undefined' && Lamejs.BitStream) {
        (window as any).BitStream = Lamejs.BitStream;
    }
    
    // 4. Define QuantizePVT (também referenciado internamente)
    if (typeof (window as any).QuantizePVT === 'undefined' && Lamejs.QuantizePVT) {
        (window as any).QuantizePVT = Lamejs.QuantizePVT;
    }
}


// Define a pausa padrão entre parágrafos (em segundos)
const PAUSE_DURATION_SECONDS = 1.5; 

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
 * Codifica um AudioBuffer em MP3 usando o lamejs.
 * @param audioBuffer O AudioBuffer a ser codificado.
 * @returns O Blob MP3.
 */
function encodeToMp3(audioBuffer: AudioBuffer): Blob {
  // Acessando Mp3Encoder através do objeto Lamejs importado
  const Mp3Encoder = Lamejs.Mp3Encoder;
  
  const numberOfChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  
  // 1. Definir o modo de áudio numericamente (1 para Mono, 3 para Stereo)
  const LAME_MODE_MONO = 1;
  const LAME_MODE_STEREO = 3;
  
  const mode = numberOfChannels === 1 ? LAME_MODE_MONO : LAME_MODE_STEREO;
  
  // O bitrate 128 é um bom padrão para voz
  // 2. Inicialização com 4 argumentos (channels, samplerate, kbps, mode)
  const mp3encoder = new Mp3Encoder(numberOfChannels, sampleRate, 128, mode); 
  
  const samplesLeft = audioBuffer.getChannelData(0);
  const samplesRight = numberOfChannels > 1 ? audioBuffer.getChannelData(1) : samplesLeft;

  const blockSize = 1152; // Tamanho do bloco padrão do lamejs
  const mp3Data: Int8Array[] = [];

  let i = 0;
  while (i < samplesLeft.length) {
    const leftChunk = floatTo16BitArray(samplesLeft.subarray(i, i + blockSize));
    let rightChunk;
    if (numberOfChannels === 2) {
      rightChunk = floatTo16BitArray(samplesRight.subarray(i, i + blockSize));
    } else {
      rightChunk = leftChunk; // Mono, usar o mesmo canal
    }

    // O encodeBuffer espera Int16Array
    const mp3buf = mp3encoder.encodeBuffer(leftChunk, rightChunk);
    if (mp3buf.length > 0) {
      mp3Data.push(new Int8Array(mp3buf));
    }

    i += blockSize;
  }

  // Finaliza a codificação
  const endmp3buf = mp3encoder.flush();
  if (endmp3buf.length > 0) {
    mp3Data.push(new Int8Array(endmp3buf));
  }

  // Combina todos os chunks MP3 em um único array
  const totalLength = mp3Data.reduce((sum, chunk) => sum + chunk.length, 0);
  const combinedMp3Data = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of mp3Data) {
    combinedMp3Data.set(chunk, offset);
    offset += chunk.length;
  }

  return new Blob([combinedMp3Data], { type: 'audio/mpeg' });
}

function floatTo16BitArray(float32Array: Float32Array): Int16Array {
  const int16Array = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return int16Array;
}

/**
 * Orquestra a concatenação de múltiplos Blobs de áudio (MP3) em um único AudioBuffer,
 * inserindo pausas entre os segmentos, e o codifica em um Blob MP3 final.
 * @param audioBlobs Array de Blobs de áudio (MP3) de cada parágrafo.
 * @returns Uma Promise que resolve para o Blob MP3 concatenado.
 */
export async function processAndConcatenateAudio(audioBlobs: Blob[]): Promise<Blob> {
  if (audioBlobs.length === 0) {
    throw new Error("Nenhum áudio fornecido para processamento.");
  }

  // 1. Decodificar todos os Blobs em AudioBuffers
  const buffers = await Promise.all(audioBlobs.map(decodeAudioBlob));
  
  // Garantir que todos os buffers tenham a mesma taxa de amostragem e canais
  if (buffers.length === 0 || buffers.some(b => b.sampleRate !== buffers[0].sampleRate)) {
      throw new Error("Taxas de amostragem inconsistentes ou buffers vazios.");
  }
  
  const sampleRate = buffers[0].sampleRate;
  const numberOfChannels = buffers[0].numberOfChannels;

  // 2. Calcular a duração total necessária, incluindo pausas
  let totalDurationSeconds = 0;
  buffers.forEach((buffer, index) => {
      totalDurationSeconds += buffer.duration;
      // Adiciona pausa após todos os buffers, exceto o último
      if (index < buffers.length - 1) {
          totalDurationSeconds += PAUSE_DURATION_SECONDS;
      }
  });
  
  // 3. Criar o OfflineAudioContext para renderização
  // @ts-ignore
  const offlineContext = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(
      numberOfChannels, 
      Math.ceil(totalDurationSeconds * sampleRate), // Garante que o buffer seja grande o suficiente
      sampleRate
  );

  let currentTime = 0;

  // 4. Agendar cada buffer no contexto offline
  buffers.forEach((buffer, index) => {
      const source = offlineContext.createBufferSource();
      source.buffer = buffer;
      source.connect(offlineContext.destination);
      
      // Inicia o segmento no tempo atual
      source.start(currentTime);
      
      // Atualiza o tempo para o próximo segmento (duração do áudio + pausa)
      currentTime += buffer.duration;
      
      if (index < buffers.length - 1) {
          currentTime += PAUSE_DURATION_SECONDS;
      }
  });

  // 5. Renderizar o áudio
  const concatenatedBuffer = await offlineContext.startRendering();

  // 6. Codificar o AudioBuffer final em MP3
  const mp3Blob = encodeToMp3(concatenatedBuffer);

  return mp3Blob;
}