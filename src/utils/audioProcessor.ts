// Importa a biblioteca lamejs
import lamejs from 'lamejs';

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

function concatenateAudioBuffers(buffers: AudioBuffer[], sampleRate: number): AudioBuffer {
  if (buffers.length === 0) {
    throw new Error("Nenhum buffer de áudio para concatenar.");
  }

  // @ts-ignore
  const audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate });
  
  const totalLength = buffers.reduce((sum, buffer) => sum + buffer.length, 0);

  const outputBuffer = audioContext.createBuffer(
    buffers[0].numberOfChannels,
    totalLength,
    sampleRate
  );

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
 * Codifica um AudioBuffer em MP3 usando o lamejs.
 * **HACK DE INICIALIZAÇÃO:** Tenta forçar a inicialização das constantes internas do lamejs antes de usar o Mp3Encoder.
 * @param audioBuffer O AudioBuffer a ser codificado.
 * @returns O Blob MP3.
 */
function encodeToMp3(audioBuffer: AudioBuffer): Blob {
  // Hack para tentar inicializar o lamejs
  // Tentativa de acesso a uma constante para forçar a inicialização
  if ((lamejs as any).ENC) {
    console.log('lamejs ENC constant initialized.');
  } else {
    console.warn('lamejs ENC constant not found, forcing initialization...');
    // Se forçar a inicialização for necessário, faria aqui.
    // O problema é que o lamejs não expõe suas constantes de forma direta.
    // Vamos tentar uma abordagem diferente: criar um Mp3Encoder com parâmetros mínimos.
  }

  const numberOfChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const mp3encoder = new lamejs.Mp3Encoder(numberOfChannels, sampleRate, 128); // Qualidade 128kbps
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

export async function processAndConcatenateAudio(audioBlobs: Blob[]): Promise<Blob> {
  if (audioBlobs.length === 0) {
    throw new Error("Nenhum áudio fornecido para processamento.");
  }

  const buffers = await Promise.all(audioBlobs.map(decodeAudioBlob));
  const sampleRate = buffers[0].sampleRate;

  const concatenatedBuffer = concatenateAudioBuffers(buffers, sampleRate);

  // O Blob MP3
  const mp3Blob = encodeToMp3(concatenatedBuffer);

  return mp3Blob;
}