import { ALL_FORMATS, AudioBufferSink, BlobSource, Input } from 'mediabunny';

/** Whisper 只吃 16kHz 单声道。 */
const TARGET_RATE = 16000;
/** 重采样分块长度，控制内存峰值。 */
const BLOCK_SECONDS = 30;

export interface AudioProgress {
  seconds: number;
  totalSeconds: number;
}

export class NoAudioTrackError extends Error {
  constructor() {
    super('no-audio-track');
    this.name = 'NoAudioTrackError';
  }
}

/**
 * 从视频文件里抽出 16kHz 单声道 Float32Array。
 *
 * 走 mediabunny 解码而不是 `AudioContext.decodeAudioData`：后者对
 * mov / webm 的支持在各浏览器上不一致，前者是我们已经验证过的解码路径。
 */
export async function extractMono16k(
  file: File,
  onProgress?: (progress: AudioProgress) => void
): Promise<Float32Array> {
  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });

  const track = await input.getPrimaryAudioTrack();
  if (!track) throw new NoAudioTrackError();

  const duration = await input.computeDuration();
  const sourceRate = track.sampleRate || 48000;
  const sink = new AudioBufferSink(track);

  const out = new Float32Array(Math.ceil(duration * TARGET_RATE));
  const blockFrames = BLOCK_SECONDS * sourceRate;
  let block = new Float32Array(blockFrames);
  let blockLength = 0;
  let outOffset = 0;
  let secondsRead = 0;

  const flush = async (final: boolean) => {
    if (blockLength === 0 && !final) return;
    const mono = block.subarray(0, blockLength);
    const resampled = await resampleBlock(mono, sourceRate);
    const room = out.length - outOffset;
    const take = Math.min(resampled.length, room);
    out.set(
      take === resampled.length ? resampled : resampled.subarray(0, take),
      outOffset
    );
    outOffset += take;
    block = new Float32Array(blockFrames);
    blockLength = 0;
  };

  for await (const { buffer } of sink.buffers()) {
    const frames = buffer.length;
    const channels = buffer.numberOfChannels;
    const data = [] as Float32Array[];
    for (let c = 0; c < channels; c++) data.push(buffer.getChannelData(c));

    let read = 0;
    while (read < frames) {
      const room = blockFrames - blockLength;
      const take = Math.min(room, frames - read);
      for (let i = 0; i < take; i++) {
        let sum = 0;
        for (let c = 0; c < channels; c++) sum += data[c][read + i];
        block[blockLength + i] = sum / channels;
      }
      blockLength += take;
      read += take;
      if (blockLength === blockFrames) await flush(false);
    }

    secondsRead += buffer.duration;
    onProgress?.({ seconds: secondsRead, totalSeconds: duration });
  }
  await flush(true);

  onProgress?.({ seconds: duration, totalSeconds: duration });
  return outOffset === out.length ? out : out.subarray(0, outOffset);
}

/**
 * 用 OfflineAudioContext 做真正的重采样（自带抗混叠滤波）。
 * 只是线性插值会在 48k→16k 时把 4~8kHz 的内容折叠下来，伤识别率。
 */
async function resampleBlock(
  mono: Float32Array,
  sourceRate: number
): Promise<Float32Array> {
  const frames = Math.round((mono.length * TARGET_RATE) / sourceRate);
  if (frames <= 0) return new Float32Array(0);

  const context = new OfflineAudioContext(1, frames, TARGET_RATE);
  const buffer = context.createBuffer(1, mono.length, sourceRate);
  buffer.getChannelData(0).set(mono);

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();

  const rendered = await context.startRendering();
  return rendered.getChannelData(0);
}
