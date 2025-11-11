/**
 * Converte um AudioBuffer (resultado do OfflineAudioContext) em um Blob de áudio WAV.
 * Baseado em implementações padrão da Web Audio API.
 * @param audioBuffer O AudioBuffer a ser convertido.
 * @returns Um Blob de áudio WAV.
 */
function audioBufferToWavBlob(audioBuffer: AudioBuffer): Blob {
  const numOfChan = audioBuffer.numberOfChannels;
  const length = audioBuffer.length * numOfChan * 2 + 44; // 44 bytes para o cabeçalho WAV
  const buffer = new ArrayBuffer(length);
  const view = new DataView(buffer);
  const channels = [];
  let i;
  let sample;
  let offset = 0;
  let pos = 0;

  // Escreve o cabeçalho WAV
  view.setUint32(pos, 0x46464952, true); // "RIFF"
  pos += 4;
  view.setUint32(pos, length - 8, true); // Tamanho do arquivo - 8
  pos += 4;
  view.setUint32(pos, 0x45564157, true); // "WAVE"
  pos += 4;
  view.setUint32(pos, 0x20746d66, true); // "fmt "
  pos += 4;
  view.setUint32(pos, 16, true); // Tamanho do chunk fmt
  pos += 4;
  view.setUint16(pos, 1, true); // Formato de áudio (1 = PCM)
  pos += 2;
  view.setUint16(pos, numOfChan, true); // Número de canais
  pos += 2;
  view.setUint32(pos, audioBuffer.sampleRate, true); // Taxa de amostragem
  pos += 4;
  view.setUint32(pos, audioBuffer.sampleRate * numOfChan * 2, true); // Byte rate
  pos += 4;
  view.setUint16(pos, numOfChan * 2, true); // Block align
  pos += 2;
  view.setUint16(pos, 16, true); // Bits por amostra
  pos += 2;
  view.setUint32(pos, 0x61746164, true); // "data"
  pos += 4;
  view.setUint32(pos, length - pos - 4, true); // Tamanho do chunk de dados
  pos += 4;

  // Obtém os dados de cada canal
  for (i = 0; i < audioBuffer.numberOfChannels; i++) {
    channels.push(audioBuffer.getChannelData(i));
  }

  // Intercala e converte os dados para 16-bit PCM
  while (pos < length) {
    for (i = 0; i < numOfChan; i++) {
      sample = Math.max(-1, Math.min(1, channels[i][offset]));
      sample = (sample < 0 ? sample * 0x8000 : sample * 0x7FFF);
      view.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }

  return new Blob([view], { type: 'audio/wav' });
}

/**
 * Concatena múltiplos Blobs de áudio (MP3/WAV) em um único Blob WAV usando a Web Audio API.
 * @param audioBlobs Array de Blobs de áudio (parágrafos).
 * @returns Uma Promise que resolve para um único Blob WAV concatenado.
 */
export async function concatenateAudioBlobs(audioBlobs: Blob[]): Promise<Blob> {
  if (audioBlobs.length === 0) {
    throw new Error("Nenhum blob de áudio fornecido para concatenação.");
  }

  // 1. Criar um AudioContext temporário para decodificação
  const audioContext = new AudioContext();
  const buffers: AudioBuffer[] = [];
  let totalDuration = 0;

  // 2. Decodificar cada Blob em AudioBuffer
  for (const blob of audioBlobs) {
    const arrayBuffer = await blob.arrayBuffer();
    const buffer = await audioContext.decodeAudioData(arrayBuffer);
    buffers.push(buffer);
    totalDuration += buffer.duration;
  }
  
  // Fechar o contexto temporário
  audioContext.close();

  // 3. Criar OfflineAudioContext para renderização
  // Usamos a taxa de amostragem e o número de canais do primeiro buffer
  const sampleRate = buffers[0].sampleRate;
  const numberOfChannels = buffers[0].numberOfChannels;
  const offlineContext = new OfflineAudioContext(numberOfChannels, totalDuration * sampleRate, sampleRate);

  let currentTime = 0;

  // 4. Conectar e posicionar cada AudioBufferSourceNode
  for (const buffer of buffers) {
    const source = offlineContext.createBufferSource();
    source.buffer = buffer;
    source.connect(offlineContext.destination);
    source.start(currentTime);
    currentTime += buffer.duration;
  }

  // 5. Renderizar o áudio
  const renderedBuffer = await offlineContext.startRendering();

  // 6. Converter o AudioBuffer renderizado para Blob WAV
  return audioBufferToWavBlob(renderedBuffer);
}