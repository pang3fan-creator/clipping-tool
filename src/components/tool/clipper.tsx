import { useCallback, useEffect, useRef, useState } from 'react';
import { IconCircleCheck, IconDownload, IconUpload } from '@tabler/icons-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { extractMono16k, NoAudioTrackError } from '@/lib/media/audio';
import { renderClip } from '@/lib/media/render';
import { pickAsrModel } from '@/lib/asr/models';
import { transcribe } from '@/lib/asr/transcribe';
import { buildSegments, type ClipSegment } from '@/lib/clips/segments';
import { cn } from '@/lib/utils';
import { m } from '@/locale/paraglide/messages';

const MAX_MINUTES = 30;
const ACCEPTED = 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm';

type GpuState = 'checking' | 'ready' | 'missing';

type Stage = 'audio' | 'model' | 'transcribe';

type Status =
  | { kind: 'idle' }
  | { kind: 'busy'; stage: Stage; percent: number }
  | { kind: 'picked'; segments: ClipSegment[] }
  | { kind: 'rendering'; segment: ClipSegment; percent: number }
  | { kind: 'rendered'; segment: ClipSegment; url: string }

type ErrorReason = 'audio' | 'generic' | 'render' | 'too_long';

type NavigatorWithGpu = Navigator & {
  gpu?: { requestAdapter(): Promise<unknown | null> };
};

async function detectGpu(): Promise<GpuState> {
  const gpu = (navigator as NavigatorWithGpu).gpu;
  if (!gpu) return 'missing';
  try {
    const adapter = await gpu.requestAdapter();
    return adapter ? 'ready' : 'missing';
  } catch {
    return 'missing';
  }
}

function readDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('unreadable'));
    };
    video.src = url;
  });
}

/**
 * 首页工具本体：选文件 → 抽音轨 → 转录 → 挑片段 → 渲染竖屏。
 * 全部在浏览器里跑，所以能力探测必须等挂载后再做。
 */
export function Clipper() {
  const [gpu, setGpu] = useState<GpuState>('checking');
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [error, setError] = useState<ErrorReason | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<File | null>(null);
  const segmentsRef = useRef<ClipSegment[]>([]);
  const busy = status.kind === 'busy' || status.kind === 'rendering';

  useEffect(() => {
    let alive = true;
    detectGpu().then((state) => {
      if (alive) setGpu(state);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (status.kind === 'rendered') URL.revokeObjectURL(status.url);
    };
  }, [status]);

  const analyze = useCallback(async (file: File, duration: number) => {
    setError(null);
    setFileName(file.name);
    fileRef.current = file;
    setStatus({ kind: 'busy', stage: 'audio', percent: 0 });

    try {
      const pcm = await extractMono16k(file, ({ seconds, totalSeconds }) => {
        setStatus({
          kind: 'busy',
          stage: 'audio',
          percent: totalSeconds > 0 ? (seconds / totalSeconds) * 100 : 0,
        });
      });

      setStatus({ kind: 'busy', stage: 'model', percent: 0 });
      const transcript = await transcribe(pcm, {
        model: pickAsrModel(),
        durationSeconds: duration,
        onProgress: ({ phase, percent }) => {
          setStatus({
            kind: 'busy',
            stage: phase === 'download' ? 'model' : 'transcribe',
            percent,
          });
        },
      });

      const segments = buildSegments(transcript.chunks);
      if (segments.length === 0) {
        setStatus({ kind: 'idle' });
        setError('generic');
        return;
      }
      segmentsRef.current = segments;
      setStatus({ kind: 'picked', segments });
    } catch (err) {
      setStatus({ kind: 'idle' });
      setError(err instanceof NoAudioTrackError ? 'audio' : 'generic');
    }
  }, []);

  const accept = useCallback(
    async (file: File) => {
      let duration: number;
      try {
        duration = await readDuration(file);
      } catch {
        setError('generic');
        return;
      }
      if (duration > MAX_MINUTES * 60) {
        setError('too_long');
        return;
      }
      void analyze(file, duration);
    },
    [analyze],
  );

  const render = useCallback(async (segment: ClipSegment) => {
    const file = fileRef.current;
    if (!file) return;
    setError(null);
    setStatus({ kind: 'rendering', segment, percent: 0 });
    try {
      const blob = await renderClip({
        file,
        start: segment.start,
        end: segment.end,
        cues: segment.cues,
        onProgress: (percent) =>
          setStatus({ kind: 'rendering', segment, percent }),
      });
      setStatus({
        kind: 'rendered',
        segment,
        url: URL.createObjectURL(blob),
      });
    } catch {
      setStatus({ kind: 'picked', segments: segmentsRef.current });
      setError('render');
    }
  }, []);

  if (gpu === 'missing') {
    return (
      <div className="mx-auto w-full max-w-xl rounded-3xl bg-mist p-8 text-left">
        <h2 className="text-lg font-bold">{m.gpu_missing_title()}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          {m.gpu_missing_body()}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl text-left">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        data-testid="video-input"
        aria-hidden="true"
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void accept(file);
          event.target.value = '';
        }}
      />

      {status.kind === 'idle' ? (
        <>
          <DropZone
            dragging={dragging}
            onDragChange={setDragging}
            onPick={() => inputRef.current?.click()}
            onFile={(file) => void accept(file)}
          />
          <div className="mt-4 flex min-h-9 items-center justify-center">
            <Button
              variant="secondary"
              size="xl"
              onClick={() => inputRef.current?.click()}
            >
              {m.upload_browse()}
            </Button>
          </div>
        </>
      ) : null}

      {busy ? (
        <div className="rounded-3xl border border-hairline bg-mist/60 p-6">
          <span className="block truncate text-sm font-semibold">
            {fileName}
          </span>
          <p className="mt-3 text-sm text-muted-foreground">
            {status.kind === 'rendering'
              ? m.tool_stage_render()
              : status.stage === 'audio'
                ? m.tool_stage_audio()
                : status.stage === 'model'
                  ? m.tool_stage_model()
                  : m.tool_stage_transcribe()}
          </p>
          <Progress value={status.percent} className="mt-3" />
        </div>
      ) : null}

      {status.kind === 'picked' ? (
        <div className="rounded-3xl border border-hairline bg-mist/60 p-6">
          <div className="flex items-center justify-between gap-4">
            <span className="truncate text-sm font-semibold">{fileName}</span>
            <IconCircleCheck className="size-5 shrink-0 text-primary" />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {m.tool_picked({ count: status.segments.length })}
          </p>
          <ul className="mt-4 space-y-3">
            {status.segments.map((segment) => (
              <li
                key={segment.id}
                className="rounded-2xl bg-background p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    {formatTime(segment.start)} – {formatTime(segment.end)}
                  </span>
                  <Button
                    size="sm"
                    data-testid="render-clip"
                    onClick={() => void render(segment)}
                  >
                    {m.tool_render()}
                  </Button>
                </div>
                <p className="mt-2 line-clamp-2 text-sm">{segment.text}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {status.kind === 'rendered' ? (
        <div className="rounded-3xl border border-hairline bg-mist/60 p-6">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-xs text-muted-foreground">
              {formatTime(status.segment.start)} – {formatTime(status.segment.end)}
            </span>
            <IconCircleCheck className="size-5 shrink-0 text-primary" />
          </div>
          <video
            src={status.url}
            controls
            className="mt-4 w-full rounded-2xl bg-black"
          />
          <a
            href={status.url}
            download="clip.mp4"
            data-testid="download-clip"
            className={buttonVariants({ size: 'xl', className: 'mt-4 w-full' })}
          >
            <IconDownload className="size-4" />
            {m.tool_download()}
          </a>
        </div>
      ) : null}

      {error ? (
        <p className="mt-4 text-center text-sm text-destructive">
          {error === 'audio'
            ? m.tool_error_audio()
            : error === 'render'
              ? m.tool_error_render()
              : error === 'too_long'
                ? m.upload_size_limit()
                : m.tool_error_generic()}
        </p>
      ) : null}
    </div>
  );
}

function DropZone({
  dragging,
  onDragChange,
  onPick,
  onFile,
}: {
  dragging: boolean;
  onDragChange: (dragging: boolean) => void;
  onPick: () => void;
  onFile: (file: File) => void;
}) {
  return (
    <button
      type="button"
      onClick={onPick}
      onDragOver={(event) => {
        event.preventDefault();
        onDragChange(true);
      }}
      onDragLeave={() => onDragChange(false)}
      onDrop={(event) => {
        event.preventDefault();
        onDragChange(false);
        const file = event.dataTransfer.files?.[0];
        if (file) onFile(file);
      }}
      className={cn(
        'flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed px-6 py-16 transition-colors',
        dragging
          ? 'border-primary bg-blue-soft'
          : 'border-hairline bg-mist/60 hover:border-primary/40 hover:bg-blue-soft/50',
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <IconUpload className="size-5" />
      </span>
      <span className="text-lg font-semibold">{m.upload_drop_title()}</span>
      <span className="text-sm text-muted-foreground">
        {m.upload_drop_hint()}
      </span>
    </button>
  );
}

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
