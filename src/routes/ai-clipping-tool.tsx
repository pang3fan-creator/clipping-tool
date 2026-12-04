import { createFileRoute } from '@tanstack/react-router';
import { PageShell, Section } from '@/components/marketing/page-shell';
import { FaqList, faqItems } from '@/components/marketing/faq';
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

      <figure>
        <img
          src="/media/app-editor.png"
          alt={m.img_app_alt()}
          width={920}
          height={500}
          loading="lazy"
          className="w-full rounded-2xl border border-hairline"
        />
      </figure>

      <Section title={m.page_ai_s1_h()}>
        <p>{m.page_ai_s1_p()}</p>
      </Section>

      <Section title={m.ai_model_h()}>
        <p>{m.ai_model_p()}</p>
        <p>{m.ai_model_p2()}</p>
      </Section>

      <Section title={m.ai_boundary_h()}>
        <p>{m.ai_boundary_p()}</p>
        <p>{m.ai_boundary_p2()}</p>
      </Section>

      <Section title={m.ai_speed_h()}>
        <p>{m.ai_speed_p()}</p>
        <p>{m.ai_speed_p2()}</p>
      </Section>

      <Section title={m.page_ai_s2_h()}>
        <p>{m.page_ai_s2_p()}</p>
      </Section>

      <Section title={m.ai_publish_h()}>
        <p>{m.ai_publish_p1()}</p>
        <p>{m.ai_publish_p2()}</p>
        <p>{m.ai_publish_p3()}</p>
      </Section>

      <Section title={m.ai_quality_h()}>
        <p>{m.ai_quality_p()}</p>
        <p>{m.ai_quality_p2()}</p>
      </Section>

      <Section title={m.ai_not_h()}>
        <p>{m.ai_not_p1()}</p>
        <p>{m.ai_not_p2()}</p>
        <p>{m.ai_not_p3()}</p>
      </Section>

      <Section title={m.page_ai_s3_h()}>
        <p>{m.page_ai_s3_p()}</p>
      </Section>

      <section>
        <h2 className="text-2xl font-bold tracking-tight">{m.ai_faq_h()}</h2>
        <div className="mt-5">
          <FaqList
            items={faqItems([
              [m.ai_faq_q1(), m.ai_faq_a1()],
              [m.ai_faq_q2(), m.ai_faq_a2()],
              [m.ai_faq_q3(), m.ai_faq_a3()],
              [m.ai_faq_q4(), m.ai_faq_a4()],
              [m.ai_faq_q5(), m.ai_faq_a5()],
              [m.ai_faq_q6(), m.ai_faq_a6()],
              [m.ai_faq_q7(), m.ai_faq_a7()],
              [m.ai_faq_q8(), m.ai_faq_a8()],
              [m.ai_faq_q9(), m.ai_faq_a9()],
              [m.ai_faq_q10(), m.ai_faq_a10()],
            ])}
          />
        </div>
      </section>
    </PageShell>
  );
}
