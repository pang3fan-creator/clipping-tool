import { IconPlus } from '@tabler/icons-react';

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * FAQ 用原生 details/summary：不需要客户端 JS，也不会在水合时抖。
 */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-hairline border-y border-hairline">
      {items.map((item) => (
        <details key={item.question} className="group py-4">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[17px] font-semibold">
            {item.question}
            <IconPlus className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-45" />
          </summary>
          <p className="mt-3 pr-8 text-[17px] leading-relaxed text-muted-foreground">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}

export function faqItems(
  entries: [string, string][],
): FaqItem[] {
  return entries.map(([question, answer]) => ({ question, answer }));
}
