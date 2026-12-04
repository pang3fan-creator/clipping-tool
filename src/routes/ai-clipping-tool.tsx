import { createFileRoute } from '@tanstack/react-router';
import { PageShell, Section } from '@/components/marketing/page-shell';
import { Clipper } from '@/components/tool/clipper';
import { seo } from '@/lib/seo';
import { m } from '@/locale/paraglide/messages';

export const Route = createFileRoute('/ai-clipping-tool')({
  head: () =>
    seo('/ai-clipping-tool', {
      title: m.meta_ai_clipping_title(),
      description: m.meta_ai_clipping_desc(),
    }),
  component: Page,
});

function Page() {
  return (
    <PageShell
      title={m.page_ai_h1()}
      lead={m.page_ai_lead()}
      related={[
        { title: m.nav_free_clipping_tool(), href: '/free-clipping-tool' },
        { title: m.nav_alternatives(), href: '/alternatives' },
        { title: m.nav_how_it_works(), href: '/how-it-works' },
      ]}
    >
      <Clipper />

      <Section title={m.page_ai_s1_h()}>
        <p>{m.page_ai_s1_p()}</p>
      </Section>
      <Section title={m.page_ai_s2_h()}>
        <p>{m.page_ai_s2_p()}</p>
      </Section>
      <Section title={m.page_ai_s3_h()}>
        <p>{m.page_ai_s3_p()}</p>
      </Section>
    </PageShell>
  );
}
