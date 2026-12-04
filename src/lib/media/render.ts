import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  Quality,
} from 'mediabunny';

/** 竖屏输出尺寸 */
const OUT_WIDTH = 1080;
const OUT_HEIGHT = 1920;
/** 0.5 实测 2.87 Mbps / SSIM 0.94，画质和体积的平衡点 */
const DEFAULT_QUALITY = 0.5;

export interface RenderCue {
  /** 相对片段起点的秒数 */
  start: number;
  end: number;
  text: string;
}

export interface RenderOptions {
  file: File;
  start: number;
  end: number;
  cues: RenderCue[];
  onProgress?: (percent: number) => void;
  quality?: number;
}

/**
 * 把源视频的一段渲染成 1080×1920 竖屏 mp4，字幕烧进画面。
 *
 * 裁切用 `fit: 'cover'` 居中裁，没有人脸追踪 —— 页面文案不能写成「智能跟拍」。
 */
export async function renderClip(options: RenderOptions): Promise<Blob> {
  const { file, start, end, cues, onProgress } = options;

  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });
  const output = new Output({
    format: new Mp4OutputFormat(),
    target: new BufferTarget(),
  });

  let canvas: OffscreenCanvas | null = null;
  let ctx: OffscreenCanvasRenderingContext2D | null = null;

  const conversion = await Conversion.init({
    input,
    output,
    trim: { start, end },
    video: {
      width: OUT_WIDTH,
      height: OUT_HEIGHT,
      fit: 'cover',
      codec: 'avc',
      quality: new Quality(options.quality ?? DEFAULT_QUALITY),
      process: (sample) => {
        if (!canvas) {
          canvas = new OffscreenCanvas(
            sample.displayWidth,
            sample.displayHeight,
          );
          ctx = canvas.getContext('2d');
        }
        if (!ctx) return canvas;
        sample.draw(ctx, 0, 0);
        const cue = cueAt(cues, sample.timestamp);
        if (cue) drawSubtitle(ctx, canvas.width, canvas.height, cue.text);
        return canvas;
      },
    },
    audio: { codec: 'aac' },
  });

  if (!conversion.isValid) {
    throw new Error('conversion-invalid');
  }

  conversion.onProgress = (progress: number) => {
    onProgress?.(progress * 100);
  };

  await conversion.execute();

  const buffer = output.target.buffer;
  if (!buffer) throw new Error('empty-output');
  onProgress?.(100);

  return new Blob([buffer], { type: 'video/mp4' });
}

function cueAt(cues: RenderCue[], time: number): RenderCue | null {
  for (const cue of cues) {
    if (time >= cue.start && time < cue.end) return cue;
  }
  return null;
}

function drawSubtitle(
  ctx: OffscreenCanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
): void {
  const fontSize = Math.round(height * 0.038);
  const lineHeight = fontSize * 1.32;
  const maxWidth = width * 0.82;

  ctx.font = `700 ${fontSize}px Inter, "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = wrapText(ctx, text.trim(), maxWidth);
  const widths = lines.map((line) => ctx.measureText(line).width);
  const blockWidth = Math.max(...widths);
  const blockHeight = lines.length * lineHeight;
  const padX = fontSize * 0.5;
  const padY = fontSize * 0.32;

  const centerX = width / 2;
  const bottomY = height * 0.82;
  const boxLeft = centerX - blockWidth / 2 - padX;
  const boxTop = bottomY - blockHeight - padY;

  // 整块只画一个底，别每行一个
  ctx.fillStyle = 'rgba(0, 0, 0, 0.74)';
  roundRect(
    ctx,
    boxLeft,
    boxTop,
    blockWidth + padX * 2,
    blockHeight + padY * 2,
    fontSize * 0.32,
  );

  ctx.fillStyle = '#ffffff';
  lines.forEach((line, index) => {
    const y = bottomY - blockHeight + index * lineHeight + lineHeight / 2;
    ctx.fillText(line, centerX, y);
  });
}

function wrapText(
  ctx: OffscreenCanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);

  // 太长的句子只留最后三行，避免盖住画面
  return lines.slice(-3);
}

function roundRect(
  ctx: OffscreenCanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}
