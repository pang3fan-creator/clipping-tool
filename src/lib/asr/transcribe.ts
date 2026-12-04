import type { AsrModel } from './models';

export interface TranscriptChunk {
  text: string;
  start: number;
  end: number;
}

export interface Transcript {
  text: string;
  chunks: TranscriptChunk[];
  modelId: string;
}

export interface TranscribeProgress {
  phase: 'download' | 'transcribe';
  /** 0-100 */
  percent: number;
}

interface DownloadEntry {
  loaded: number;
  total: number;
}

/**
 * 跑 Whisper。模型走 WebGPU，首次会从 Hugging Face 下载（large-v3-turbo q4f16 约 564MB），
 * 之后浏览器缓存，二次加载约 2 秒。
 */
export async function transcribe(
  pcm: Float32Array,
  options: {
    model: AsrModel;
    durationSeconds: number;
    onProgress?: (progress: TranscribeProgress) => void;
  },
): Promise<Transcript> {
  const { model, durationSeconds, onProgress } = options;

  const { pipeline, env } = await import('@huggingface/transformers');
  env.allowLocalModels = false;
  // ORT 的 wasm 有 26MB，放不进 Workers 静态资源，由 /ort/$file 从 R2 发
  if (env.backends?.onnx?.wasm) {
    env.backends.onnx.wasm.wasmPaths = '/ort/';
  }

  const downloads = new Map<string, DownloadEntry>();
  const reportDownload = () => {
    let loaded = 0;
    let total = 0;
    for (const entry of downloads.values()) {
      loaded += entry.loaded;
      total += entry.total;
    }
    if (total > 0) {
      onProgress?.({ phase: 'download', percent: (loaded / total) * 100 });
    }
  };

  const asr = await pipeline('automatic-speech-recognition', model.id, {
    device: 'webgpu',
    dtype: model.dtype,
    progress_callback: (progress: {
      status: string;
      file?: string;
      loaded?: number;
      total?: number;
    }) => {
      if (progress.status === 'progress' && progress.file && progress.total) {
        downloads.set(progress.file, {
          loaded: progress.loaded ?? 0,
          total: progress.total,
        });
        reportDownload();
      }
    },
  });

  let done = 0;
  const result = await asr(pcm, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
    chunk_callback: () => {
      // 每个 chunk 推进 25 秒（30 秒窗口减 5 秒重叠）
      done += 25;
      const percent = Math.min(99, (done / durationSeconds) * 100);
      onProgress?.({ phase: 'transcribe', percent });
    },
  });

  const raw = result as {
    text?: string;
    chunks?: { text: string; timestamp: [number, number | null] }[];
  };

  const chunks: TranscriptChunk[] = (raw.chunks ?? []).map((chunk) => ({
    text: chunk.text.trim(),
    start: chunk.timestamp[0],
    end: chunk.timestamp[1] ?? chunk.timestamp[0] + 1,
  }));

  onProgress?.({ phase: 'transcribe', percent: 100 });

  return {
    text: raw.text ?? '',
    chunks,
    modelId: model.id,
  };
}
