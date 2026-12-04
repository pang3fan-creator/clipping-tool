import { createFileRoute } from '@tanstack/react-router';
import { PageShell, Section } from '@/components/marketing/page-shell';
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
    row.href ? (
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
      <div>
        {/* 桌面端用表格 */}
        <table className="hidden w-full border-collapse text-left text-sm md:table">
          <thead>
            <tr className="border-b border-hairline">
              {headers.map((header, index) => (
                <th
                  key={header}
                  className={cn(
                    'py-3 pr-4 text-xs font-bold uppercase tracking-[0.06em] text-muted-foreground',
                    index > 0 && 'pl-2',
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
                  'border-b border-hairline align-top',
                  row.ours && 'bg-blue-soft/50',
                )}
              >
                <td className="py-3 pr-4 font-semibold">{toolCell(row)}</td>
                <td className="py-3 pl-2 text-muted-foreground">{row.where}</td>
                <td className="py-3 pl-2 text-muted-foreground">{row.upload}</td>
                <td className="py-3 pl-2 text-muted-foreground">{row.best}</td>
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
                'rounded-2xl border border-hairline p-4',
                row.ours && 'border-primary/40 bg-blue-soft/50',
              )}
            >
              <p className="font-semibold">{toolCell(row)}</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {m.page_alt_table_runs()}
                  </dt>
                  <dd>{row.where}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {m.page_alt_table_upload()}
                  </dt>
                  <dd>{row.upload}</dd>
                </div>
              </dl>
              <p className="mt-2 text-sm text-muted-foreground">{row.best}</p>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          {m.page_alt_note()}
        </p>
      </div>

      <Section title={m.page_alt_s1_h()}>
        <p>{m.page_alt_s1_p()}</p>
      </Section>
      <Section title={m.page_alt_s2_h()}>
        <p>{m.page_alt_s2_p()}</p>
      </Section>
    </PageShell>
  );
}
