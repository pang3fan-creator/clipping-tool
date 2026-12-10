import type { ReactNode } from 'react';
import { IconPlus } from '@tabler/icons-react';

export interface FaqItem {
  question: string;
  answer: ReactNode;
}

/**
 * FAQ 用原生 details/summary：不需要客户端 JS，也不会在水合时抖。
 * 行件按 DESIGN.md 的 faq-accordion：canvas-soft 底、12px 圆角、24px 内边距。
 */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <details
          key={item.question}
          className="group rounded-lg bg-canvas-soft px-6 py-5"
        >
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[16px] font-semibold leading-[1.5] md:text-body-lg">
            {item.question}
            <IconPlus className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-45" />
          </summary>
          <p className="mt-3 max-w-[92%] text-[15px] leading-[1.65] text-muted-foreground md:text-[16px]">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}

export function faqItems(entries: [string, ReactNode][]): FaqItem[] {
  return entries.map(([question, answer]) => ({ question, answer }));
}
