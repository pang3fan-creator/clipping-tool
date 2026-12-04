import { createFileRoute } from '@tanstack/react-router';
import { PageShell, Section } from '@/components/marketing/page-shell';
import { Clipper } from '@/components/tool/clipper';
import { seo } from '@/lib/seo';
import { m } from '@/locale/paraglide/messages';

export const Route = createFileRoute('/free-clipping-tool')({
  head: () =>
    seo('/free-clipping-tool', {
      title: m.meta_free_clipping_title(),
      description: m.meta_free_clipping_desc(),
    }),
  component: Page,
});

function Page() {
  return (
    <PageShell
      title={m.page_free_h1()}
      lead={m.page_free_lead()}
      related={[
        { title: m.nav_ai_clipping_tool(), href: '/ai-clipping-tool' },
        { title: m.nav_alternatives(), href: '/alternatives' },
        { title: m.nav_how_it_works(), href: '/how-it-works' },
      ]}
    >
      <Clipper />

      <Section title={m.page_free_s1_h()}>
        <p>{m.page_free_s1_p()}</p>
      </Section>
      <Section title={m.page_free_s2_h()}>
        <p>{m.page_free_s2_p()}</p>
      </Section>
      <Section title={m.page_free_s3_h()}>
        <p>{m.page_free_s3_p()}</p>
      </Section>
    </PageShell>
  );
}
