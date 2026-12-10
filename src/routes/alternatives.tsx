import { createFileRoute, Link } from '@tanstack/react-router';
import {
  FaqSection,
  PageShell,
  Pair,
  Section,
} from '@/components/marketing/page-shell';
import { faqItems } from '@/components/marketing/faq';
import { cn } from '@/lib/utils';
import { seo } from '@/lib/seo';
import { m } from '@/locale/paraglide/messages';

export const Route = createFileRoute('/alternatives')({
  head: () =>
    seo('/alternatives', {
      title: m.meta_alternatives_title(),
      description: m.meta_alternatives_desc(),
    }),
  component: Page,
});

interface Row {
  tool: string;
  where: string;
  upload: string;
  best: string;
  href?: string;
  ours?: boolean;
}

function rows(): Row[] {
  return [
    {
      tool: m.page_alt_row_ours(),
      where: m.page_alt_where_browser(),
      upload: m.page_alt_no(),
      best: m.page_alt_ours_best(),
      ours: true,
    },
    {
      tool: m.page_alt_row_opus(),
      where: m.page_alt_where_cloud(),
      upload: m.page_alt_yes(),
      best: m.page_alt_opus_best(),
      href: 'https://www.opus.pro/',
    },
    {
      tool: m.page_alt_row_vizard(),
      where: m.page_alt_where_cloud(),
      upload: m.page_alt_yes(),
      best: m.page_alt_vizard_best(),
      href: 'https://vizard.ai/',
    },
    {
      tool: m.page_alt_row_eklipse(),
      where: m.page_alt_where_cloud(),
      upload: m.page_alt_yes(),
      best: m.page_alt_eklipse_best(),
      href: 'https://www.eklipse.gg/',
    },
    {
      tool: m.page_alt_row_openshorts(),
      where: m.page_alt_where_local(),
      upload: m.page_alt_no(),
      best: m.page_alt_openshorts_best(),
      href: 'https://github.com/Anil-matcha/Open-Shorts-AI-video-generator',
    },
  ];
}

function Page() {
  const data = rows();
  const headers = [
    m.page_alt_table_tool(),
    m.page_alt_table_runs(),
    m.page_alt_table_upload(),
    m.page_alt_table_best(),
  ];

  const toolCell = (row: Row) =>
    row.ours ? (
      <Link
        to="/"
        className="underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
      >
        {row.tool}
      </Link>
    ) : row.href ? (
      <a
        href={row.href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="underline decoration-hairline underline-offset-4 hover:decoration-primary"
      >
        {row.tool}
      </a>
    ) : (
      row.tool
    );

  return (
    <PageShell
      title={m.page_alt_h1()}
      lead={m.page_alt_lead()}
      related={[
        { title: m.nav_ai_clipping_tool(), href: '/ai-clipping-tool' },
        { title: m.nav_free_clipping_tool(), href: '/free-clipping-tool' },
        { title: m.nav_how_it_works(), href: '/how-it-works' },
      ]}
    >
      <div className="rounded-frame border border-hairline px-5 py-4 md:px-8 md:py-6">
        {/* 桌面端用表格 */}
        <table className="hidden w-full border-collapse text-left md:table">
          <thead>
            <tr className="border-b border-hairline">
              {headers.map((header, index) => (
                <th
                  key={header}
                  className={cn(
                    'pb-3 text-[12px] font-bold uppercase leading-[1.45] text-muted-foreground',
                    index > 0 ? 'pl-3' : 'pr-4'
                  )}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr
                key={row.tool}
                className={cn(
                  'border-b border-hairline align-top last:border-0',
                  row.ours && 'bg-blue-soft/60'
                )}
              >
                <td className="py-4 pr-4 font-semibold">{toolCell(row)}</td>
                <td className="py-4 pl-3 text-[15px] text-muted-foreground">
                  {row.where}
                </td>
                <td className="py-4 pl-3 text-[15px] text-muted-foreground">
                  {row.upload}
                </td>
                <td className="py-4 pl-3 text-[15px] text-muted-foreground">
                  {row.best}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 移动端用卡片，避免横向滚表格 */}
        <ul className="space-y-3 md:hidden">
          {data.map((row) => (
            <li
              key={row.tool}
              className={cn(
                'rounded-media border border-hairline p-4',
                row.ours && 'border-primary/40 bg-blue-soft/60'
              )}
            >
              <p className="font-semibold">{toolCell(row)}</p>
              <dl className="mt-3 space-y-1.5 text-[14px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {m.page_alt_table_runs()}
                  </dt>
                  <dd className="text-right font-medium">{row.where}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {m.page_alt_table_upload()}
                  </dt>
                  <dd className="text-right font-medium">{row.upload}</dd>
                </div>
              </dl>
              <p className="mt-3 text-[14px] leading-[1.6] text-muted-foreground">
                {row.best}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-[13px] leading-[1.6] text-muted-foreground">
          {m.page_alt_note()}
        </p>
      </div>

      <Section title={m.alt_opus_h()}>
        <p>{m.alt_opus_p()}</p>
      </Section>

      <Section title={m.alt_vizard_h()}>
        <p>{m.alt_vizard_p()}</p>
      </Section>

      <Section title={m.alt_eklipse_h()}>
        <p>{m.alt_eklipse_p()}</p>
      </Section>

      <Section title={m.alt_openshorts_h()}>
        <p>{m.alt_openshorts_p()}</p>
      </Section>

      <Section title={m.alt_eval_h()}>
        <p>{m.alt_eval_p()}</p>
        <p>{m.alt_eval_p2()}</p>
      </Section>

      <Section title={m.alt_agree_h()}>
        <p>{m.alt_agree_p()}</p>
        <p>{m.alt_agree_p2()}</p>
      </Section>

      <Pair
        yesTitle={m.alt_when_local_h()}
        noTitle={m.alt_when_cloud_h()}
        yes={<p>{m.alt_when_local_p()}</p>}
        no={<p>{m.alt_when_cloud_p()}</p>}
      />

      <FaqSection
        title={m.alt_faq_h()}
        items={faqItems([
          [m.alt_faq_q1(), m.alt_faq_a1()],
          [m.alt_faq_q2(), m.alt_faq_a2()],
          [m.alt_faq_q3(), m.alt_faq_a3()],
          [m.alt_faq_q4(), m.alt_faq_a4()],
          [m.alt_faq_q5(), m.alt_faq_a5()],
          [m.alt_faq_q6(), m.alt_faq_a6()],
          [m.alt_faq_q7(), m.alt_faq_a7()],
        ])}
      />
    </PageShell>
  );
}
