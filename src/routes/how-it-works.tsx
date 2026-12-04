import { createFileRoute } from '@tanstack/react-router';
import { PageShell, Section } from '@/components/marketing/page-shell';
import { seo } from '@/lib/seo';
import { m } from '@/locale/paraglide/messages';

export const Route = createFileRoute('/how-it-works')({
  head: () =>
    seo('/how-it-works', {
      title: m.meta_how_title(),
      description: m.meta_how_desc(),
    }),
  component: Page,
});

function Page() {
  return (
    <PageShell
      title={m.page_how_h1()}
      lead={m.page_how_lead()}
      related={[
        { title: m.nav_ai_clipping_tool(), href: '/ai-clipping-tool' },
        { title: m.nav_free_clipping_tool(), href: '/free-clipping-tool' },
        { title: m.nav_alternatives(), href: '/alternatives' },
      ]}
    >
      <Section title={m.page_how_s1_h()}>
        <p>{m.page_how_s1_p()}</p>
      </Section>
      <Section title={m.page_how_s2_h()}>
        <p>{m.page_how_s2_p()}</p>
      </Section>
      <Section title={m.page_how_s3_h()}>
        <p>{m.page_how_s3_p()}</p>
      </Section>
      <Section title={m.page_how_s4_h()}>
        <p>{m.page_how_s4_p()}</p>
      </Section>
      <Section title={m.page_how_privacy_h()}>
        <p>{m.page_how_privacy_p()}</p>
      </Section>
      <Section title={m.page_how_req_h()}>
        <p>{m.page_how_req_p()}</p>
      </Section>
    </PageShell>
  );
}
