import { useEffect, useRef, useState } from 'react';
import { IconScissors } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import type { ClipSegment } from '@/lib/clips/segments';
import { cn } from '@/lib/utils';
import { m } from '@/locale/paraglide/messages';

interface EditorProps {
  /** 源视频的 blob URL，由父组件创建和释放 */
  previewUrl: string;
  duration: number;
  segments: ClipSegment[];
  selected: Set<string>;
  onToggle: (id: string) => void;
  onTrim: (id: string, start: number, end: number) => void;
  onRender: () => void;
}

const MIN_CLIP_SECONDS = 3;

/**
 * 挑片段 + 手动调起止点。
 *
 * 预览的 9:16 框用 `object-cover` 裁源视频，和导出时的 `fit: 'cover'`
 * 是同一套居中裁逻辑，所以看到的就是导出的。
 */
export function Editor({
  previewUrl,
  duration,
  segments,
  selected,
  onToggle,
  onTrim,
  onRender,
}: EditorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeId, setActiveId] = useState<string | null>(
    segments[0]?.id ?? null
  );

  const active = segments.find((segment) => segment.id === activeId) ?? null;

  const seek = (seconds: number) => {
    const video = videoRef.current;
    if (video) video.currentTime = seconds;
  };

  const play = (segment: ClipSegment) => {
    setActiveId(segment.id);
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = segment.start;
    void video.play();
  };

  useEffect(() => {
    if (!active) return;
    const video = videoRef.current;
    if (!video) return;
    if (video.currentTime < active.start || video.currentTime > active.end) {
      video.currentTime = active.start;
    }
  }, [active?.start, active?.end, active]);

  return (
    <div className="w-full">
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {/* 预览 */}
        <div className="mx-auto w-full max-w-[260px] shrink-0 md:mx-0">
          <div className="aspect-[9/16] w-full overflow-hidden rounded-2xl bg-black">
            <video
              ref={videoRef}
              src={previewUrl}
              playsInline
              preload="auto"
              controls={false}
              className="h-full w-full object-cover"
              onLoadedMetadata={() => {
                const video = videoRef.current;
                if (!video) return;
                // 定位到起始帧后往后再挪一点，否则 0 秒不会触发重绘，预览是黑的
                video.currentTime = (segments[0]?.start ?? 0) + 0.3;
              }}
              onTimeUpdate={() => {
                const video = videoRef.current;
                if (!video || !active) return;
                if (video.currentTime > active.end) {
                  video.currentTime = active.start;
                  void video.play();
                }
              }}
            />
          </div>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {m.editor_preview_hint()}
          </p>
        </div>

        {/* 片段列表 */}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">
            {m.editor_pick_hint({ count: segments.length })}
          </p>
          <ul className="mt-3 space-y-3">
            {segments.map((segment) => {
              const checked = selected.has(segment.id);
              const length = Math.max(0, segment.end - segment.start);
              return (
                <li
                  key={segment.id}
                  className={cn(
                    'rounded-2xl border p-4 transition-colors',
                    checked
                      ? 'border-primary/40 bg-blue-soft/40'
                      : 'border-hairline bg-background'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={checked}
                      aria-label={m.editor_include_clip()}
                      onCheckedChange={() => onToggle(segment.id)}
                      className="mt-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => play(segment)}
                          className="font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        >
                          {formatTime(segment.start)} –{' '}
                          {formatTime(segment.end)}
                          <span className="ml-2 no-underline">
                            {formatDuration(length)}
                          </span>
                        </button>
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm">
                        {segment.text}
                      </p>

                      <div className="mt-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <IconScissors className="size-3.5" />
                          {m.editor_trim_label()}
                        </div>
                        <Slider
                          min={0}
                          max={Math.max(duration, 1)}
                          step={0.1}
                          value={[segment.start, segment.end]}
                          onValueChange={(value) => {
                            const next = (
                              Array.isArray(value) ? value : [value, value]
                            ) as number[];
                            const start = Math.min(
                              next[0],
                              next[1] - MIN_CLIP_SECONDS
                            );
                            const end = Math.max(
                              next[1],
                              next[0] + MIN_CLIP_SECONDS
                            );
                            onTrim(
                              segment.id,
                              Math.max(0, start),
                              Math.min(duration, end)
                            );
                            seek(Math.max(0, start));
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <Button
            size="xl"
            className="mt-5 w-full"
            disabled={selected.size === 0}
            onClick={onRender}
          >
            {m.editor_render_button({ count: selected.size })}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatDuration(seconds: number): string {
  return `${Math.max(1, Math.round(seconds))}s`;
}
