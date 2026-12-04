import { useCallback, useEffect, useRef, useState } from 'react';
import { IconUpload } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { m } from '@/locale/paraglide/messages';

const MAX_MINUTES = 30;
const ACCEPTED = 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm';

type GpuState = 'checking' | 'ready' | 'missing';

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
 * 首页工具本体。全部在浏览器里跑，所以必须等挂载后再探测能力，
 * 否则 SSR 阶段碰 `navigator` 会直接报错。
 */
export function Clipper() {
  const [gpu, setGpu] = useState<GpuState>('checking');
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    detectGpu().then((state) => {
      if (alive) setGpu(state);
    });
    return () => {
      alive = false;
    };
  }, []);

  const accept = useCallback(async (file: File) => {
    setError(null);
    setFileName(null);
    let duration: number;
    try {
      duration = await readDuration(file);
    } catch {
      setError(m.upload_unreadable());
      return;
    }
    if (duration > MAX_MINUTES * 60) {
      setError(m.upload_size_limit());
      return;
    }
    setFileName(file.name);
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
    <div className="w-full max-w-xl">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void accept(file);
          event.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) void accept(file);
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

      <div className="mt-4 flex min-h-9 items-center justify-center gap-3">
        {fileName ? (
          <p className="text-sm text-foreground">
            {m.upload_picked({ name: fileName })}
          </p>
        ) : (
          <Button
            variant="secondary"
            size="xl"
            onClick={() => inputRef.current?.click()}
          >
            {m.upload_browse()}
          </Button>
        )}
      </div>

      {error ? (
        <p className="mt-2 text-center text-sm text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
