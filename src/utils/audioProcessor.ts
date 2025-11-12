// Importa a biblioteca lamejs
import * as Lamejs from 'lamejs';

// WORKAROUND PARA LAMEJS: A biblioteca espera que certas classes internas
// estejam disponíveis no escopo global (window). Nós as configuramos aqui
// antes de usar qualquer função da biblioteca.
if (typeof window !== 'undefined') {
    // @ts-ignore
    if (typeof window.MPEGMode === 'undefined') {
        // @ts-ignore
        window.MPEGMode = { STEREO: 3, MONO: 1 };
    }
    // @ts-ignore
    if (typeof window.Lame === 'undefined') {
        // @ts-ignore
        window.Lame = Lamejs;
    }
    // @ts-ignore
    if (typeof window.BitStream === 'undefined' && Lamejs.BitStream) {
        // @ts-ignore
        window.BitStream = Lamejs.BitStream;
    }
    // @ts-ignore
    if (typeof window.QuantizePVT === 'undefined' && Lamejs.QuantizePVT) {
        // @ts-ignore
        window.QuantizePVT = Lamejs.QuantizePVT;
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
  const Mp3Encoder = Lamejs.Mp3Encoder;
  
  const numberOfChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  
  const mp3encoder = new Mp3Encoder(numberOfChannels, sampleRate, 128); 
  
  const samplesLeft = audioBuffer.getChannelData(0);
  const samplesRight = numberOfChannels > 1 ? audioBuffer.getChannelData(1) : samplesLeft;

  const blockSize = 1152;
  const mp3Data: Int8Array[] = [];

  let i = 0;
  while (i < samplesLeft.length) {
    const leftChunk = floatTo16BitArray(samplesLeft.subarray(i, i + blockSize));
    let rightChunk;
    if (numberOfChannels === 2) {
      rightChunk = floatTo16BitArray(samplesRight.subarray(i, i + blockSize));
    } else {
      rightChunk = leftChunk;
    }

    const mp3buf = mp3encoder.encodeBuffer(leftChunk, rightChunk);
    if (mp3buf.length > 0) {
      mp3Data.push(new Int8Array(mp3buf));
    }

    i += blockSize;
  }

  const endmp3buf = mp3encoder.flush();
  if (endmp3buf.length > 0) {
    mp3Data.push(new Int8Array(endmp3buf));
  }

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

  const buffers = await Promise.all(audioBlobs.map(decodeAudioBlob));
  
  if (buffers.length === 0 || buffers.some(b => b.sampleRate !== buffers[0].sampleRate)) {
      throw new Error("Taxas de amostragem inconsistentes ou buffers vazios.");
  }
  
  const sampleRate = buffers[0].sampleRate;
  const numberOfChannels = buffers[0].numberOfChannels;

  let totalDurationSeconds = 0;
  buffers.forEach((buffer, index) => {
      totalDurationSeconds += buffer.duration;
      if (index < buffers.length - 1) {
          totalDurationSeconds += PAUSE_DURATION_SECONDS;
      }
  });
  
  // @ts-ignore
  const offlineContext = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(
      numberOfChannels, 
      Math.ceil(totalDurationSeconds * sampleRate),
      sampleRate
  );

  let currentTime = 0;

  buffers.forEach((buffer, index) => {
      const source = offlineContext.createBufferSource();
      source.buffer = buffer;
      source.connect(offlineContext.destination);
      
      source.start(currentTime);
      
      currentTime += buffer.duration;
      
      if (index < buffers.length - 1) {
          currentTime += PAUSE_DURATION_SECONDS;
      }
  });

  const concatenatedBuffer = await offlineContext.startRendering();

  const mp3Blob = encodeToMp3(concatenatedBuffer);

  return mp3Blob;
}