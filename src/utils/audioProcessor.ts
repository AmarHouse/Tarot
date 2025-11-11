import * as lamejs from 'lamejs';

// --- FIX para lamejs ReferenceError: MPEGMode, MPEGChannelMode, Lame is not defined ---
// lamejs espera que estas constantes estejam globalmente disponíveis em alguns ambientes.
// Nós as definimos no escopo global (globalThis) para garantir que as funções internas
// do Mp3Encoder possam acessá-las.
if (typeof globalThis.MPEGMode === 'undefined') {
  globalThis.MPEGMode = {
    MPEG1: 1,
    MPEG2: 0,
    MPEG25: 2
  };
}
if (typeof globalThis.MPEGChannelMode === 'undefined') {
  globalThis.MPEGChannelMode = {
    STEREO: 0,
    JOINTSTEREO: 1,
    DUALCHANNEL: 2,
    MONO: 3
  };
}
// Adicionando a constante Lame que é usada internamente
if (typeof globalThis.Lame === 'undefined') {
    globalThis.Lame = lamejs.Lame;
}
// -------------------------------------------------------------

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

  // Calcula o comprimento total
  const totalLength = buffers.reduce((sum, buffer) => sum + buffer.length, 0);

  // @ts-ignore
  const outputBuffer = new (window.AudioContext || window.webkitAudioContext)({ sampleRate }).createBuffer(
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
 * Codifica um AudioBuffer em um Blob MP3 usando lamejs.
 * @param audioBuffer O AudioBuffer a ser codificado.
 * @returns Uma Promise que resolve para o Blob MP3.
 */
function encodeToMp3(audioBuffer: AudioBuffer): Blob {
  // Usando lamejs.Mp3Encoder
  const mp3Encoder = new lamejs.Mp3Encoder(
    audioBuffer.numberOfChannels, 
    audioBuffer.sampleRate, 
    128 // Bitrate (kbps)
  );

  const mp3Data: Int8Array[] = [];
  const channelData = [];
  for (let i = 0; i < audioBuffer.numberOfChannels; i++) {
    channelData.push(audioBuffer.getChannelData(i));
  }

  const blockSize = 1152; // Tamanho de bloco padrão para lamejs
  const numSamples = audioBuffer.length;
  
  for (let i = 0; i < numSamples; i += blockSize) {
    const sample = [];
    for (let c = 0; c < audioBuffer.numberOfChannels; c++) {
      // Pega o bloco de amostras para cada canal
      sample.push(channelData[c].subarray(i, i + blockSize));
    }

    // Converte float32 para int16 (necessário para lamejs)
    const left = sample[0];
    const right = audioBuffer.numberOfChannels > 1 ? sample[1] : left;
    
    // lamejs espera Int16Array
    const left16 = new Int16Array(left.length);
    const right16 = new Int16Array(right.length);
    
    for (let k = 0; k < left.length; k++) {
        left16[k] = Math.max(-32768, Math.min(32767, left[k] * 32767));
        right16[k] = Math.max(-32768, Math.min(32767, right[k] * 32767));
    }

    const mp3buf = mp3Encoder.encode(left16, right16);
    if (mp3buf.length > 0) {
      mp3Data.push(new Int8Array(mp3buf));
    }
  }

  // Flush final
  const mp3buf = mp3Encoder.flush();
  if (mp3buf.length > 0) {
    mp3Data.push(new Int8Array(mp3buf));
  }

  // Cria o Blob MP3
  const blob = new Blob(mp3Data, { type: 'audio/mp3' });
  return blob;
}

/**
 * Processa uma lista de Blobs de áudio (MP3s individuais) em um único Blob MP3 concatenado.
 * @param audioBlobs Array de Blobs de áudio (MP3).
 * @returns Uma Promise que resolve para o Blob MP3 final.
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

  // 3. Codificar o AudioBuffer concatenado em MP3
  const mp3Blob = encodeToMp3(concatenatedBuffer);

  return mp3Blob;
}