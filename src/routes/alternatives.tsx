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
  watermark: string;
  free: string;
  ours?: boolean;
}

function rows(): Row[] {
  return [
    {
      tool: m.page_alt_row_ours(),
      where: m.page_alt_where_browser(),
      upload: m.page_alt_no(),
      watermark: m.page_alt_no(),
      free: m.page_alt_unlimited(),
      ours: true,
    },
    {
      tool: m.page_alt_row_opus(),
      where: m.page_alt_where_cloud(),
      upload: m.page_alt_yes(),
      watermark: m.page_alt_yes(),
      free: m.page_alt_limited(),
    },
    {
      tool: m.page_alt_row_vizard(),
      where: m.page_alt_where_cloud(),
      upload: m.page_alt_yes(),
      watermark: m.page_alt_yes(),
      free: m.page_alt_limited(),
    },
    {
      tool: m.page_alt_row_eklipse(),
      where: m.page_alt_where_cloud(),
      upload: m.page_alt_yes(),
      watermark: m.page_alt_yes(),
      free: m.page_alt_limited(),
    },
    {
      tool: m.page_alt_row_openshorts(),
      where: m.page_alt_where_local(),
      upload: m.page_alt_no(),
      watermark: m.page_alt_no(),
      free: m.page_alt_unlimited(),
    },
  ];
}

function Page() {
  const data = rows();
  const headers = [
    m.page_alt_table_tool(),
    m.page_alt_table_runs(),
    m.page_alt_table_upload(),
    m.page_alt_table_watermark(),
    m.page_alt_table_free(),
  ];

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
                  'border-b border-hairline',
                  row.ours && 'bg-blue-soft/50',
                )}
              >
                <td className="py-3 pr-4 font-semibold">{row.tool}</td>
                <td className="py-3 pl-2 text-muted-foreground">{row.where}</td>
                <td className="py-3 pl-2 text-muted-foreground">{row.upload}</td>
                <td className="py-3 pl-2 text-muted-foreground">
                  {row.watermark}
                </td>
                <td className="py-3 pl-2 text-muted-foreground">{row.free}</td>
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
              <p className="font-semibold">{row.tool}</p>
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
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {m.page_alt_table_watermark()}
                  </dt>
                  <dd>{row.watermark}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {m.page_alt_table_free()}
                  </dt>
                  <dd>{row.free}</dd>
                </div>
              </dl>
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
