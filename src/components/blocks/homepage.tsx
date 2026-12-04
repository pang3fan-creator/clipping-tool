import { Clipper } from '@/components/tool/clipper';
import { FaqList, faqItems } from '@/components/marketing/faq';
import { Section } from '@/components/marketing/page-shell';
import { m } from '@/locale/paraglide/messages';

export function HomePage() {
  return (
    <main className="flex w-full flex-col items-center">
      <section className="mx-auto flex w-full max-w-5xl flex-col items-center px-6 pt-16 text-center md:pt-24">
        <h1 className="max-w-3xl text-balance text-4xl font-bold leading-[1.05] tracking-tight md:text-7xl">
          {m.home_hero_title()}
        </h1>
        <p className="mt-6 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-[1.65]">
          {m.home_hero_lead()}
        </p>

        <div className="mt-12 flex w-full max-w-4xl justify-center md:mt-14">
          <Clipper />
        </div>

        <p className="mt-8 text-sm text-muted-foreground">
          {m.home_trust_line()}
        </p>
      </section>

      <div className="mx-auto mt-20 w-full max-w-3xl px-6 md:mt-24">
        <section>
          <h2 className="text-2xl font-bold tracking-tight">
            {m.home_sample_h()}
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground">
            {m.home_sample_p()}
          </p>
          <video
            src="/media/sample-clip.mp4"
            poster="/media/sample-clip-poster.jpg"
            controls
            playsInline
            preload="metadata"
            className="mx-auto mt-6 w-full max-w-[300px] rounded-2xl bg-black"
          />
        </section>

        <div className="mt-14 space-y-10">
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

          <Section title={m.home_steps_h()}>
            <p>{m.home_steps_p1()}</p>
            <p>{m.home_steps_p2()}</p>
            <p>{m.home_steps_p3()}</p>
            <p>{m.home_steps_p4()}</p>
          </Section>

          <Section title={m.home_limits_h()}>
            <p>{m.home_limits_p1()}</p>
            <p>{m.home_limits_p2()}</p>
            <p>{m.home_limits_p3()}</p>
          </Section>

          <Section title={m.home_audience_h()}>
            <p>{m.home_audience_p1()}</p>
            <p>{m.home_audience_p2()}</p>
          </Section>

          <Section title={m.home_checklist_h()}>
            <p>{m.home_checklist_p1()}</p>
            <p>{m.home_checklist_p2()}</p>
            <p>{m.home_checklist_p3()}</p>
            <p>{m.home_checklist_p4()}</p>
          </Section>

          <Section title={m.home_why_h()}>
            <p>{m.home_why_p()}</p>
          </Section>

          <section>
            <h2 className="text-2xl font-bold tracking-tight">
              {m.home_faq_h()}
            </h2>
            <div className="mt-5">
              <FaqList
                items={faqItems([
                  [m.home_faq_q1(), m.home_faq_a1()],
                  [m.home_faq_q2(), m.home_faq_a2()],
                  [m.home_faq_q3(), m.home_faq_a3()],
                  [m.home_faq_q4(), m.home_faq_a4()],
                  [m.home_faq_q5(), m.home_faq_a5()],
                  [m.home_faq_q6(), m.home_faq_a6()],
                  [m.home_faq_q7(), m.home_faq_a7()],
                  [m.home_faq_q8(), m.home_faq_a8()],
                  [m.home_faq_q9(), m.home_faq_a9()],
                  [m.home_faq_q10(), m.home_faq_a10()],
                  [m.home_faq_q11(), m.home_faq_a11()],
                  [m.home_faq_q12(), m.home_faq_a12()],
                ])}
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
