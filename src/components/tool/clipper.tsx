import { useCallback, useEffect, useRef, useState } from 'react';
import { IconUpload } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Editor } from '@/components/tool/editor';
import { Results, type RenderedClip } from '@/components/tool/results';
import { extractMono16k, NoAudioTrackError } from '@/lib/media/audio';
import { renderClip } from '@/lib/media/render';
import { pickAsrModel } from '@/lib/asr/models';
import { transcribe } from '@/lib/asr/transcribe';
import {
  buildSegments,
  cuesForRange,
  type ClipSegment,
} from '@/lib/clips/segments';
import type { TranscriptChunk } from '@/lib/asr/transcribe';
import { cn } from '@/lib/utils';
import { m } from '@/locale/paraglide/messages';

const MAX_MINUTES = 30;
const ACCEPTED = 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm';

type GpuState = 'checking' | 'ready' | 'missing';

type Stage = 'audio' | 'model' | 'transcribe';

type Status =
  | { kind: 'idle' }
  | { kind: 'busy'; stage: Stage; percent: number }
  | { kind: 'editor' }
  | { kind: 'rendering'; index: number; total: number; percent: number }
  | { kind: 'done' };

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
 * 首页工具本体：选文件 → 抽音轨 → 转录 → 挑片段调起止点 → 批量渲染导出。
 * 全部在浏览器里跑，所以能力探测必须等挂载后再做。
 */
export function Clipper() {
  const [gpu, setGpu] = useState<GpuState>('checking');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [error, setError] = useState<ErrorReason | null>(null);
  const [dragging, setDragging] = useState(false);

  const [fileName, setFileName] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [segments, setSegments] = useState<ClipSegment[]>([]);
  const [chunks, setChunks] = useState<TranscriptChunk[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [rendered, setRendered] = useState<RenderedClip[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<File | null>(null);
  const renderedRef = useRef<RenderedClip[]>([]);


  useEffect(() => {
    let alive = true;
    detectGpu().then((state) => {
      if (alive) setGpu(state);
    });
    return () => {
      alive = false;
    };
  }, []);

  const releaseRendered = useCallback(() => {
    for (const clip of renderedRef.current) URL.revokeObjectURL(clip.url);
    renderedRef.current = [];
    setRendered([]);
  }, []);

  useEffect(() => () => releaseRendered(), [releaseRendered]);

  const analyze = useCallback(async (file: File) => {
    setError(null);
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

      const next = buildSegments(transcript.chunks);
      if (next.length === 0) {
        setStatus({ kind: 'idle' });
        setError('generic');
        return;
      }
      setChunks(transcript.chunks);
      setSegments(next);
      setSelected(new Set(next.map((segment) => segment.id)));
      setStatus({ kind: 'editor' });
    } catch (err) {
      setStatus({ kind: 'idle' });
      setError(err instanceof NoAudioTrackError ? 'audio' : 'generic');
    }
  }, [duration]);

  const accept = useCallback(
    async (file: File) => {
      let seconds: number;
      try {
        seconds = await readDuration(file);
      } catch {
        setError('generic');
        return;
      }
      if (seconds > MAX_MINUTES * 60) {
        setError('too_long');
        return;
      }
      fileRef.current = file;
      setFileName(file.name);
      setDuration(seconds);
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(file);
      });
      void analyze(file);
    },
    [analyze],
  );

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const trim = useCallback((id: string, start: number, end: number) => {
    setSegments((prev) =>
      prev.map((segment) =>
        segment.id === id ? { ...segment, start, end } : segment,
      ),
    );
  }, []);

  const renderAll = useCallback(async () => {
    const file = fileRef.current;
    if (!file) return;
    const picks = segments.filter((segment) => selected.has(segment.id));
    if (picks.length === 0) return;

    releaseRendered();
    setError(null);
    setStatus({ kind: 'rendering', index: 1, total: picks.length, percent: 0 });

    const done: RenderedClip[] = [];
    try {
      for (const [position, segment] of picks.entries()) {
        setStatus({
          kind: 'rendering',
          index: position + 1,
          total: picks.length,
          percent: 0,
        });
        const blob = await renderClip({
          file,
          start: segment.start,
          end: segment.end,
          cues: cuesForRange(chunks, segment.start, segment.end),
          onProgress: (percent) =>
            setStatus({
              kind: 'rendering',
              index: position + 1,
              total: picks.length,
              percent,
            }),
        });
        done.push({
          id: segment.id,
          url: URL.createObjectURL(blob),
          start: segment.start,
          end: segment.end,
          index: position + 1,
        });
      }
      renderedRef.current = done;
      setRendered(done);
      setStatus({ kind: 'done' });
    } catch {
      for (const clip of done) URL.revokeObjectURL(clip.url);
      setStatus({ kind: 'editor' });
      setError('render');
    }
  }, [segments, chunks, selected, releaseRendered]);

  const startOver = useCallback(() => {
    releaseRendered();
    setSegments([]);
    setSelected(new Set());
    setFileName(null);
    setDuration(0);
    setError(null);
    fileRef.current = null;
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setStatus({ kind: 'idle' });
  }, [releaseRendered]);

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
    <div className="w-full text-left">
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
        <div className="mx-auto w-full max-w-xl">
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
        </div>
      ) : null}

      {status.kind === 'busy' || status.kind === 'rendering' ? (
        <div className="mx-auto w-full max-w-xl rounded-3xl border border-hairline bg-mist/60 p-6">
          <span className="block truncate text-sm font-semibold">
            {fileName}
          </span>
          <p className="mt-3 text-sm text-muted-foreground">
            {status.kind === 'rendering'
              ? m.render_progress({
                  index: status.index,
                  total: status.total,
                })
              : status.stage === 'audio'
                ? m.tool_stage_audio()
                : status.stage === 'model'
                  ? m.tool_stage_model()
                  : m.tool_stage_transcribe()}
          </p>
          <Progress value={status.percent} className="mt-3" />
        </div>
      ) : null}

      {status.kind === 'editor' && fileRef.current && previewUrl ? (
        <Editor
          previewUrl={previewUrl}
          duration={duration}
          segments={segments}
          selected={selected}
          onToggle={toggle}
          onTrim={trim}
          onRender={() => void renderAll()}
        />
      ) : null}

      {status.kind === 'done' ? (
        <Results
          clips={rendered}
          onBackToClips={() => {
            releaseRendered();
            setStatus({ kind: 'editor' });
          }}
          onStartOver={startOver}
        />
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
