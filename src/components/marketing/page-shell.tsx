import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { IconArrowRight } from '@tabler/icons-react';
import { FaqList, type FaqItem } from '@/components/marketing/faq';
import { cn } from '@/lib/utils';
import { m } from '@/locale/paraglide/messages';

export interface RelatedPage {
  title: string;
  href: string;
}

interface PageShellProps {
  title: string;
  lead: ReactNode;
  children: ReactNode;
  related: RelatedPage[];
}

const CONTAINER = 'mx-auto w-full max-w-[1200px] px-6';

/**
 * 内页骨架。首页是营销页，内页是说明文档，所以用「左标题 / 右正文」的编辑式
 * 两栏做固定节奏，靠浅灰色带、炭黑块和钴蓝收尾提供起伏。
 */
export function PageShell({ title, lead, children, related }: PageShellProps) {
  return (
    <div className="flex w-full flex-col">
      <section className="pt-12 pb-12 md:pt-16 md:pb-14">
        <div className={CONTAINER}>
          <h1 className="max-w-[900px] text-balance text-[2.25rem] font-bold leading-[1.1] md:text-[3.5rem]">
            {title}
          </h1>
          <p className="mt-5 max-w-[720px] text-pretty text-[1.0625rem] leading-[1.65] text-muted-foreground md:text-lead">
            {lead}
          </p>
        </div>
      </section>

      <div className={cn(CONTAINER, 'space-y-14 pb-16 md:space-y-20 md:pb-20')}>
        {children}
      </div>

      <section className={CONTAINER}>
        <div className="rounded-[32px] bg-primary px-6 py-14 text-center text-primary-foreground md:rounded-pastel md:px-14 md:py-20">
          <h2 className="mx-auto max-w-[640px] text-[1.5rem] font-bold leading-[1.18] md:text-[2.5rem]">
            {m.page_cta_use_tool()}
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] text-[1rem] leading-[1.65] text-primary-foreground/85 md:text-body-lg">
            {m.footer_tagline()}
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-[16px] font-semibold text-ink transition-opacity hover:opacity-90"
          >
            {m.upload_browse()}
            <IconArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <nav
        aria-label={m.related_pages_title()}
        className={cn(CONTAINER, 'py-10 md:py-14')}
      >
        <p className="text-[13px] font-bold uppercase leading-[1.45] text-muted-foreground">
          {m.related_pages_title()}
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {related.map((page) => (
            <li key={page.href}>
              <Link
                to={page.href}
                className="inline-flex min-h-11 items-center rounded-full bg-mist px-4 text-[15px] font-semibold text-foreground transition-colors hover:bg-blue-soft hover:text-primary"
              >
                {page.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

/**
 * 一段正文。标题在左、内容在右，左栏那列标题顺着看下来就是目录。
 */
export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-12">
      <h2 className="text-[1.5rem] font-bold leading-[1.2] md:text-[2.125rem] md:leading-[1.22]">
        {title}
      </h2>
      <div className="space-y-4 text-[16px] leading-[1.7] text-muted-foreground md:text-[17px]">
        {children}
      </div>
    </section>
  );
}

/** 带内边距的浅灰块，用来放工具本体或一整张图。 */
export function Band({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[920px] rounded-media bg-mist px-5 py-10 md:rounded-frame md:px-10 md:py-12">
      <div className="mx-auto w-full max-w-[680px]">{children}</div>
    </div>
  );
}

/** 炭黑块：放「它不做什么」这类必须被看见的话。 */
export function Callout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] bg-surface-dark px-6 py-10 text-white md:rounded-pastel md:px-12 md:py-14">
      <h2 className="max-w-[680px] text-[1.5rem] font-bold leading-[1.22] md:text-[2.125rem]">
        {title}
      </h2>
      <div className="mt-7 max-w-[820px] space-y-4 text-[15px] leading-[1.7] text-white/70 md:mt-8 md:text-[16px]">
        {children}
      </div>
    </section>
  );
}

/** 两张并排的粉彩卡，给「适合 / 不适合」这类对照用。 */
export function Pair({
  yes,
  no,
  yesTitle,
  noTitle,
}: {
  yes: ReactNode;
  no: ReactNode;
  yesTitle: string;
  noTitle: string;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-6">
      <div className="rounded-frame bg-blue-soft p-7 md:p-9">
        <h2 className="text-[1.25rem] font-bold leading-[1.25] md:text-[1.5rem]">
          {yesTitle}
        </h2>
        <div className="mt-3 space-y-3 text-[15px] leading-[1.7] text-ink/80 md:text-[16px]">
          {yes}
        </div>
      </div>
      <div className="rounded-frame bg-mist p-7 md:p-9">
        <h2 className="text-[1.25rem] font-bold leading-[1.25] md:text-[1.5rem]">
          {noTitle}
        </h2>
        <div className="mt-3 space-y-3 text-[15px] leading-[1.7] text-ink/70 md:text-[16px]">
          {no}
        </div>
      </div>
    </div>
  );
}

/** 带序号的卡片网格，流程类内容用。 */
export function StepGrid({ steps }: { steps: string[] }) {
  return (
    <ol className="grid gap-3 md:grid-cols-2 md:gap-4">
      {steps.map((text, index) => (
        <li
          key={text}
          className="rounded-media border border-hairline bg-canvas p-6"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-primary-foreground">
            {index + 1}
          </span>
          <p className="mt-5 text-[15px] leading-[1.6] text-muted-foreground md:text-[16px]">
            {text}
          </p>
        </li>
      ))}
    </ol>
  );
}

/** 图片装进粉彩卡里，不做裸图。 */
const FIGURE_WIDTH = {
  narrow: 'max-w-[300px]',
  default: 'max-w-[560px]',
  wide: 'max-w-none',
} as const;

export function Figure({
  src,
  alt,
  width,
  height,
  caption,
  tone = 'blue',
  size = 'default',
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  tone?: 'blue' | 'mist';
  size?: keyof typeof FIGURE_WIDTH;
}) {
  return (
    <figure
      className={cn(
        'mx-auto rounded-pastel p-4 md:p-6',
        tone === 'blue' ? 'bg-blue-soft' : 'bg-mist',
        FIGURE_WIDTH[size]
      )}
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        className="w-full rounded-media"
      />
      {caption ? (
        <figcaption className="px-2 pt-3 text-[13px] leading-[1.5] text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** 常见问题：标题 + 灰底圆角行。 */
export function FaqSection({
  title,
  items,
}: {
  title: string;
  items: FaqItem[];
}) {
  return (
    <section>
      <h2 className="text-[1.5rem] font-bold leading-[1.2] md:text-[2.125rem]">
        {title}
      </h2>
      <div className="mt-8">
        <FaqList items={items} />
      </div>
    </section>
  );
}
