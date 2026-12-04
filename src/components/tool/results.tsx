import { IconDownload } from '@tabler/icons-react';
import { buttonVariants } from '@/components/ui/button';
import { Button } from '@/components/ui/button';
import { formatTime } from '@/components/tool/editor';
import { m } from '@/locale/paraglide/messages';

export interface RenderedClip {
  id: string;
  url: string;
  start: number;
  end: number;
  index: number;
}

interface ResultsProps {
  clips: RenderedClip[];
  onBackToClips: () => void;
  onStartOver: () => void;
}

export function Results({ clips, onBackToClips, onStartOver }: ResultsProps) {
  return (
    <div className="w-full">
      <p className="text-sm text-muted-foreground">
        {m.results_title({ count: clips.length })}
      </p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clips.map((clip) => (
          <li
            key={clip.id}
            className="overflow-hidden rounded-2xl border border-hairline bg-background"
          >
            <div className="aspect-[9/16] w-full bg-black">
              <video
                src={clip.url}
                controls
                playsInline
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
              <span className="font-mono text-xs text-muted-foreground">
                {formatTime(clip.start)} – {formatTime(clip.end)}
              </span>
              <a
                href={clip.url}
                download={`clip-${clip.index}.mp4`}
                data-testid="download-clip"
                className={buttonVariants({ size: 'sm' })}
              >
                <IconDownload className="size-3.5" />
                {m.tool_download()}
              </a>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button
          variant="secondary"
          size="xl"
          className="flex-1"
          onClick={onBackToClips}
        >
          {m.results_back_to_clips()}
        </Button>
        <Button
          variant="ghost"
          size="xl"
          className="flex-1"
          onClick={onStartOver}
        >
          {m.results_start_over()}
        </Button>
      </div>
    </div>
  );
}
