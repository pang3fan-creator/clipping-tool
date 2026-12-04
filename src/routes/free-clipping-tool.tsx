import { createFileRoute } from '@tanstack/react-router';
import { PageShell, Section } from '@/components/marketing/page-shell';
import { FaqList, faqItems } from '@/components/marketing/faq';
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

      <Section title={m.free_cost_h()}>
        <p>{m.free_cost_p()}</p>
        <p>{m.free_cost_p2()}</p>
      </Section>

      <Section title={m.free_trial_h()}>
        <p>{m.free_trial_p()}</p>
        <p>{m.free_trial_p2()}</p>
      </Section>

      <Section title={m.free_limit_h()}>
        <p>{m.free_limit_p()}</p>
        <p>{m.free_limit_p2()}</p>
      </Section>

      <figure>
        <img
          src="/media/sample-clip-poster.jpg"
          alt={m.img_sample_alt()}
          width={1080}
          height={1920}
          loading="lazy"
          className="mx-auto w-full max-w-[300px] rounded-2xl border border-hairline"
        />
      </figure>

      <Section title={m.free_slow_h()}>
        <p>{m.free_slow_p()}</p>
        <p>{m.free_slow_p2()}</p>
        <p>{m.free_slow_p3()}</p>
      </Section>

      <Section title={m.free_watermark_h()}>
        <p>{m.free_watermark_p()}</p>
      </Section>

      <Section title={m.free_privacy_h()}>
        <p>{m.free_privacy_p()}</p>
        <p>{m.free_privacy_p2()}</p>
      </Section>

      <Section title={m.page_free_s2_h()}>
        <p>{m.page_free_s2_p()}</p>
      </Section>

      <Section title={m.page_free_s3_h()}>
        <p>{m.page_free_s3_p()}</p>
      </Section>

      <section>
        <h2 className="text-2xl font-bold tracking-tight">{m.free_faq_h()}</h2>
        <div className="mt-5">
          <FaqList
            items={faqItems([
              [m.free_faq_q1(), m.free_faq_a1()],
              [m.free_faq_q2(), m.free_faq_a2()],
              [m.free_faq_q3(), m.free_faq_a3()],
              [m.free_faq_q4(), m.free_faq_a4()],
              [m.free_faq_q5(), m.free_faq_a5()],
              [m.free_faq_q6(), m.free_faq_a6()],
              [m.free_faq_q7(), m.free_faq_a7()],
              [m.free_faq_q8(), m.free_faq_a8()],
              [m.free_faq_q9(), m.free_faq_a9()],
              [m.free_faq_q10(), m.free_faq_a10()],
              [m.free_faq_q11(), m.free_faq_a11()],
            ])}
          />
        </div>
      </section>
    </PageShell>
  );
}
