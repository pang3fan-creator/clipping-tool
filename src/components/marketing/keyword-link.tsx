import { Link } from '@tanstack/react-router';
import { cn } from '@/lib/utils';

/**
 * 把一条已有文案里的某个短语变成站内链接。
 *
 * 为什么这样做：文案是逐条写在翻译文件里的，把一句话拆成前后两段来嵌链接，
 * 翻译一改就断成两半。这里按短语定位，短语在这句话里找不到就原样输出整句，
 * 页面上不会出现半截子句子，翻译漏改也只是少一条内链。
 *
 * 短语本身也来自翻译文件（anchor_ 开头那几个），不在代码里硬编码英文。
 */
export function KeywordLink({
  text,
  phrase,
  to,
  inverted = false,
}: {
  text: string;
  phrase: string;
  to: string;
  /** 放在钴蓝 / 炭黑这种深色底上时用，普通钴蓝链接在深底上看不见 */
  inverted?: boolean;
}) {
  const at = phrase ? text.toLowerCase().indexOf(phrase.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;

  return (
    <>
      {text.slice(0, at)}
      <Link
        to={to}
        className={cn(
          'font-semibold underline underline-offset-2 transition-colors',
          inverted
            ? 'text-white decoration-white/40 hover:decoration-white'
            : 'text-primary decoration-primary/30 hover:decoration-primary'
        )}
      >
        {text.slice(at, at + phrase.length)}
      </Link>
      {text.slice(at + phrase.length)}
    </>
  );
}
