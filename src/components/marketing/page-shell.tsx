import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { buttonVariants } from '@/components/ui/button';
import { m } from '@/locale/paraglide/messages';

export interface RelatedPage {
  title: string;
  href: string;
}

interface PageShellProps {
  title: string;
  lead: string;
  children: ReactNode;
  related: RelatedPage[];
}

/**
 * 内页的统一骨架：标题 + 导语 + 正文 + 相关页面 + 回到工具的入口。
 * 正文由各页自己组织，这里只负责节奏和间距。
 */
export function PageShell({ title, lead, children, related }: PageShellProps) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 pt-16 pb-24 md:pt-24">
      <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl">
        {title}
      </h1>
      <p className="mt-5 text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-[1.65]">
        {lead}
      </p>

      <div className="mt-12 space-y-10">{children}</div>

      <div className="mt-14">
        <Link to="/" className={buttonVariants({ size: 'xl' })}>
          {m.page_cta_use_tool()}
        </Link>
      </div>

      <nav
        aria-label={m.related_pages_title()}
        className="mt-16 border-t pt-8"
      >
        <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
          {m.related_pages_title()}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {related.map((page) => (
            <li key={page.href}>
              <Link
                to={page.href}
                className="inline-flex items-center rounded-full bg-mist px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-blue-soft hover:text-primary"
              >
                {page.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-[17px] leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}
