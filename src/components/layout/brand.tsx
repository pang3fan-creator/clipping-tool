import { Link } from '@tanstack/react-router';
import { websiteConfig } from '@/config/website';
import { cn } from '@/lib/utils';

/**
 * 品牌标记：钴蓝圆角方块里是一个 9:16 的白色画框，
 * 框里那条钴蓝横杠就是烧进画面的字幕 —— 工具本身的样子。
 * 同一个形状在 public/favicon.svg 里，改这里要同步改那边。
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn('shrink-0 text-primary', className)}
    >
      <rect width="24" height="24" rx="6.5" fill="currentColor" />
      <rect x="8.4" y="3.8" width="7.2" height="16.4" rx="2.3" fill="#fff" />
      <rect
        x="9.9"
        y="13.4"
        width="4.2"
        height="1.9"
        rx="0.95"
        fill="currentColor"
      />
    </svg>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5', className)}>
      <BrandMark className="size-7" />
      <span className="font-display text-[19px] font-bold tracking-[-0.01em] text-foreground">
        {websiteConfig.metadata?.name}
      </span>
    </Link>
  );
}
