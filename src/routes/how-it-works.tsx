import { createFileRoute } from '@tanstack/react-router';
import {
  Callout,
  FaqSection,
  Figure,
  PageShell,
  Section,
} from '@/components/marketing/page-shell';
import { faqItems } from '@/components/marketing/faq';
import { KeywordLink } from '@/components/marketing/keyword-link';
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
        <p>
          <KeywordLink
            text={m.page_how_s2_p()}
            phrase={m.anchor_speech_model()}
            to="/ai-clipping-tool"
          />
        </p>
      </Section>

      <Section title={m.page_how_s3_h()}>
        <p>{m.page_how_s3_p()}</p>
      </Section>

      <Section title={m.page_how_s4_h()}>
        <p>{m.page_how_s4_p()}</p>
      </Section>

      <Figure
        src="/media/app-editor.png"
        alt={m.img_app_alt()}
        width={920}
        height={500}
        size="wide"
        tone="mist"
      />

      <Section title={m.how_pipeline_h()}>
        <p>{m.how_pipeline_p()}</p>
        <p>{m.how_pipeline_p2()}</p>
        <p>{m.how_pipeline_p3()}</p>
      </Section>

      <Section title={m.how_browser_h()}>
        <p>{m.how_browser_p()}</p>
        <p>{m.how_browser_p2()}</p>
      </Section>

      <Section title={m.how_first_h()}>
        <p>{m.how_first_p()}</p>
        <p>{m.how_first_p2()}</p>
      </Section>

      <Section title={m.how_gpu_h()}>
        <p>{m.how_gpu_p()}</p>
        <p>{m.how_gpu_p2()}</p>
      </Section>

      <Section title={m.how_render_h()}>
        <p>{m.how_render_p()}</p>
        <p>{m.how_render_p2()}</p>
      </Section>

      <Section title={m.how_session_h()}>
        <p>{m.how_session_p()}</p>
        <p>{m.how_session_p2()}</p>
        <p>{m.how_session_p3()}</p>
      </Section>

      <Callout title={m.page_how_privacy_h()}>
        <p>
          <KeywordLink
            text={m.page_how_privacy_p()}
            phrase={m.anchor_no_account()}
            to="/free-clipping-tool"
          />
        </p>
      </Callout>

      <Section title={m.page_how_req_h()}>
        <p>{m.page_how_req_p()}</p>
      </Section>

      <FaqSection
        title={m.how_faq_h()}
        items={faqItems([
          [m.how_faq_q1(), m.how_faq_a1()],
          [m.how_faq_q2(), m.how_faq_a2()],
          [m.how_faq_q3(), m.how_faq_a3()],
          [m.how_faq_q4(), m.how_faq_a4()],
          [m.how_faq_q5(), m.how_faq_a5()],
          [m.how_faq_q6(), m.how_faq_a6()],
          [m.how_faq_q7(), m.how_faq_a7()],
          [m.how_faq_q8(), m.how_faq_a8()],
        ])}
      />
    </PageShell>
  );
}
