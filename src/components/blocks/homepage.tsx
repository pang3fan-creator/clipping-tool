import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import {
  IconArrowRight,
  IconCheck,
  IconX,
  IconCloudOff,
  IconDownload,
  IconEye,
  IconFocus2,
  IconFolderOpen,
  IconStack2,
  IconWand,
} from '@tabler/icons-react';
import { Clipper } from '@/components/tool/clipper';
import { FaqList, faqItems } from '@/components/marketing/faq';
import { KeywordLink } from '@/components/marketing/keyword-link';
import { m } from '@/locale/paraglide/messages';
import { cn } from '@/lib/utils';

/**
 * 内容栏宽 1200px，是 DESIGN.md「Grid & Container」给的数值。
 * 每一屏的底色在 section 上，色带是真全宽，内容再收进这个容器。
 */
const CONTAINER = 'mx-auto w-full max-w-[1200px] px-6';

/**
 * 首页上的「选择文件」和工具内部是同一个 input，
 * 所以这里只是找到它再点一下，选完文件由 Clipper 接走。
 */
function openFilePicker() {
  const input = document.getElementById('clip-file-input');
  if (!(input instanceof HTMLInputElement)) {
    document
      .getElementById('the-tool')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  input.scrollIntoView({ behavior: 'smooth', block: 'center' });
  input.click();
}

/**
 * DESIGN.md 的 text-link-arrow：钴蓝文字 + 尾巴箭头。
 * 页面里重复主 CTA 用它，不加按钮，免得每一屏都在喊。
 */
const TEXT_LINK =
  'group inline-flex min-h-11 items-center gap-1.5 text-[16px] font-bold text-primary transition-colors hover:text-primary/75';

function TryLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openFilePicker}
      className={cn(TEXT_LINK, className)}
    >
      {m.link_try_it()}
      <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

/** 同一种文字链，但去另一个页面。首页只放一条，免得每一屏都在往外指。 */
function ArrowLink({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link to={to} className={cn(TEXT_LINK, className)}>
      {children}
      <IconArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

const STATS = [
  ['home_stat_1_value', 'home_stat_1_label'],
  ['home_stat_2_value', 'home_stat_2_label'],
  ['home_stat_3_value', 'home_stat_3_label'],
  ['home_stat_4_value', 'home_stat_4_label'],
] as const;

const steps = () => [
  m.home_steps_p1(),
  m.home_steps_p2(),
  m.home_steps_p3(),
  m.home_steps_p4(),
];

const checklist = () => [
  { icon: IconStack2, text: m.home_checklist_p1() },
  { icon: IconEye, text: m.home_checklist_p2() },
  { icon: IconDownload, text: m.home_checklist_p3() },
  { icon: IconFolderOpen, text: m.home_checklist_p4() },
];

const limits = () => [
  { icon: IconFocus2, text: m.home_limits_p1() },
  { icon: IconWand, text: m.home_limits_p2() },
  { icon: IconCloudOff, text: m.home_limits_p3() },
];

export function HomePage() {
  return (
    <div className="flex w-full flex-col">
      <Hero />
      <Stats />
      <WhyBand />
      <Sample />
      <Steps />
      <Audience />
      <Checklist />
      <Limits />
      <Faq />
      <FinalCta />
    </div>
  );
}

/** 白纸 hero：标题、导语、工具卡片。卡片是整页唯一的 Elevation 2。 */
function Hero() {
  return (
    <section className="pt-12 pb-14 md:pt-20 md:pb-20">
      <div className={CONTAINER}>
        <div className="mx-auto max-w-[1000px] text-center">
          <h1 className="text-balance text-[2.5rem] font-bold leading-[1.08] md:text-display-lg">
            {m.home_hero_title()}
          </h1>
          <p className="mx-auto mt-6 max-w-[620px] text-pretty text-[1.0625rem] leading-[1.6] text-muted-foreground md:text-lead">
            {m.home_hero_lead()}
          </p>
        </div>

        <div id="the-tool" className="mx-auto mt-10 max-w-[760px] md:mt-12">
          <Clipper />
        </div>

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {m
            .home_trust_line()
            .split(' · ')
            .map((item) => (
              <li
                key={item}
                className="rounded-full bg-blue-soft px-2.5 py-1.5 text-[12px] font-semibold text-primary md:px-3.5 md:text-[13px]"
              >
                {item}
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}

/** 四个真实测出来的数字，安静地放在 hero 下面。 */
function Stats() {
  return (
    <section className="pb-16 md:pb-20">
      <div className={CONTAINER}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-8">
          {STATS.map(([value, label]) => (
            <div key={value} className="flex flex-col">
              <dd className="text-[1.75rem] font-bold leading-none tracking-[-0.01em] md:text-[2.125rem]">
                {m[value]()}
              </dd>
              <dt className="mt-2.5 text-[14px] leading-[1.5] text-muted-foreground">
                {m[label]()}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** 钴蓝全宽色带：整页唯一的强色块，讲为什么这个工具不用上传。 */
function WhyBand() {
  return (
    <section className="px-2 md:px-9">
      <div className="mx-auto w-full max-w-[1368px] rounded-[32px] bg-primary px-6 py-16 text-primary-foreground md:rounded-pastel md:px-14 md:py-24">
        <div className="grid gap-8 md:grid-cols-[0.95fr_1.05fr] md:items-center md:gap-16">
          <div>
            <h2 className="text-[1.75rem] font-bold leading-[1.16] md:text-display-md">
              {m.home_why_h()}
            </h2>
            {/* 色带里的嵌套卡：把这一句从正文里拎出来当引语，右半边才不空 */}
            <p className="mt-8 rounded-media bg-blue-deep px-6 py-6 text-[18px] font-semibold leading-[1.45] text-white md:px-8 md:py-7 md:text-[22px]">
              {m.home_why_quote()}
            </p>
          </div>
          <div>
            <p className="text-[1.0625rem] leading-[1.65] text-primary-foreground/85 md:text-[1.25rem] md:leading-[1.6]">
              <KeywordLink
                text={m.home_why_p()}
                phrase={m.anchor_cloud_clipping_tools()}
                to="/alternatives"
                inverted
              />
            </p>
            <button
              type="button"
              onClick={openFilePicker}
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-surface-dark px-7 text-[16px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              {m.page_cta_use_tool()}
              <IconArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** 两栏：文案在左，粉彩卡里放真实成片。移动端图在上、字在下。 */
function Sample() {
  return (
    <section className={cn(CONTAINER, 'py-16 md:py-28')}>
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className="text-[1.75rem] font-bold leading-[1.16] md:text-[2.75rem]">
            {m.home_sample_h()}
          </h2>
          <p className="mt-5 text-[1rem] leading-[1.65] text-muted-foreground md:text-body-lg md:leading-[1.65]">
            {m.home_sample_p()}
          </p>
          <TryLink className="mt-6" />
        </div>

        <div className="order-first rounded-pastel bg-blue-soft p-6 md:order-none md:p-10">
          <video
            src="/media/sample-clip.mp4"
            poster="/media/sample-clip-poster.jpg"
            controls
            playsInline
            preload="metadata"
            aria-label={m.img_sample_alt()}
            className="mx-auto w-full max-w-[300px] rounded-media bg-black shadow-floating"
          />
        </div>
      </div>
    </section>
  );
}

/** 浅灰整带：四步流程 + 一张真实界面截图。 */
function Steps() {
  return (
    <section className="bg-mist">
      <div className={cn(CONTAINER, 'py-16 md:py-28')}>
        <h2 className="max-w-[760px] text-[1.75rem] font-bold leading-[1.16] md:text-[2.75rem]">
          {m.home_steps_h()}
        </h2>

        <ol className="mt-10 grid gap-3 md:grid-cols-4 md:gap-4">
          {steps().map((text, index) => (
            <li
              key={text}
              className="rounded-media border border-hairline bg-canvas p-6"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-primary-foreground">
                {index + 1}
              </span>
              <p className="mt-5 text-[15px] leading-[1.6] text-muted-foreground md:text-[16px]">
                <KeywordLink
                  text={text}
                  phrase={m.anchor_whisper()}
                  to="/ai-clipping-tool"
                />
              </p>
            </li>
          ))}
        </ol>

        <figure className="mx-auto mt-4 max-w-[920px] overflow-hidden rounded-frame border border-hairline bg-canvas p-3 md:p-4">
          <img
            src="/media/app-editor.png"
            alt={m.img_app_alt()}
            width={920}
            height={500}
            loading="lazy"
            className="w-full rounded-media"
          />
          <figcaption className="px-2 pt-3 pb-1 text-[13px] leading-[1.5] text-muted-foreground">
            {m.home_editor_caption()}
          </figcaption>
        </figure>

        <ArrowLink to="/how-it-works" className="mt-6">
          {m.home_steps_more()}
        </ArrowLink>
      </div>
    </section>
  );
}

/** 谁适合、谁不适合。两张粉彩卡对着放。 */
function Audience() {
  return (
    <section className={cn(CONTAINER, 'py-16 md:py-28')}>
      <h2 className="max-w-[760px] text-[1.75rem] font-bold leading-[1.16] md:text-[2.75rem]">
        {m.home_audience_h()}
      </h2>

      <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6">
        <div className="rounded-frame bg-blue-soft p-8 md:p-12">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <IconCheck className="size-5" />
          </span>
          <p className="mt-6 text-[1rem] leading-[1.65] text-ink md:text-body-lg md:leading-[1.65]">
            {m.home_audience_p1()}
          </p>
        </div>

        <div className="rounded-frame bg-mist p-8 md:p-12">
          <span className="flex size-10 items-center justify-center rounded-full bg-canvas text-muted-foreground">
            <IconX className="size-5" />
          </span>
          <p className="mt-6 text-[1rem] leading-[1.65] text-ink md:text-body-lg md:leading-[1.65]">
            {m.home_audience_p2()}
          </p>
        </div>
      </div>
    </section>
  );
}

/** 动手前的四件事，四列小卡。 */
function Checklist() {
  return (
    <section className={cn(CONTAINER, 'pb-16 md:pb-28')}>
      <h2 className="max-w-[760px] text-[1.75rem] font-bold leading-[1.16] md:text-[2.75rem]">
        {m.home_checklist_h()}
      </h2>

      <div className="mt-10 grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {checklist().map(({ icon: Icon, text }) => (
          <div key={text} className="rounded-media bg-mist p-6">
            <Icon className="size-5 text-primary" />
            <p className="mt-4 text-[15px] leading-[1.6] text-muted-foreground">
              {text}
            </p>
          </div>
        ))}
      </div>

      <TryLink className="mt-8" />
    </section>
  );
}

/** 炭黑整带：它不做什么。全站最该被看见的诚实声明，所以用最重的底。 */
function Limits() {
  return (
    <section className="px-2 md:px-9">
      <div className="mx-auto w-full max-w-[1368px] rounded-[32px] bg-surface-dark px-6 py-16 text-white md:rounded-pastel md:px-14 md:py-24">
        <h2 className="max-w-[760px] text-[1.75rem] font-bold leading-[1.16] md:text-[2.75rem]">
          {m.home_limits_h()}
        </h2>

        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
          {limits().map(({ icon: Icon, text }) => (
            <div key={text}>
              <Icon className="size-5 text-white/50" />
              <p className="mt-4 text-[15px] leading-[1.65] text-white/70 md:text-[16px]">
                {text}
              </p>
            </div>
          ))}
        </div>

        {/* 中心裁切到底裁掉什么：左边是完整画框，白框里是活下来的部分 */}
        <figure className="mx-auto mt-14 max-w-[820px] md:mt-16">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
            <div className="relative w-full overflow-hidden rounded-media">
              <img
                src="/media/source-frame.jpg"
                alt={m.img_source_frame_alt()}
                width={1280}
                height={720}
                loading="lazy"
                className="block w-full"
              />
              {/* 窗口两侧压暗：中间那条 9:16 的带子才是活下来的部分 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-[34.18%] bg-ink/60"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-[34.18%] bg-ink/60"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-[31.64%] -translate-x-1/2 border-2 border-white/85"
              />
            </div>
            <IconArrowRight className="hidden size-5 shrink-0 text-white/50 sm:block" />
            <img
              src="/media/crop-frame.jpg"
              alt={m.img_crop_frame_alt()}
              width={405}
              height={720}
              loading="lazy"
              className="w-[31.6%] rounded-media sm:w-[176px] sm:shrink-0"
            />
          </div>
          <figcaption className="mt-5 text-center text-[13px] leading-[1.6] text-white/55">
            {m.home_crop_caption()}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/** 常见问题：白底，问题行用 canvas-soft 的圆角行。 */
function Faq() {
  return (
    <section className="mx-auto w-full max-w-[880px] px-6 py-16 md:py-28">
      <h2 className="text-[1.75rem] font-bold leading-[1.16] md:text-[2.75rem]">
        {m.home_faq_h()}
      </h2>
      <div className="mt-10">
        <FaqList
          items={faqItems([
            [
              m.home_faq_q1(),
              <KeywordLink
                key="faq-no-watermark"
                text={m.home_faq_a1()}
                phrase={m.anchor_no_watermark()}
                to="/free-clipping-tool"
              />,
            ],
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
  );
}

/** 收尾：第二条钴蓝色带，把动作收回来。 */
function FinalCta() {
  return (
    <section className="px-2 pb-16 md:px-9 md:pb-24">
      <div className="mx-auto w-full max-w-[1368px] rounded-[32px] bg-primary px-6 py-16 text-center text-primary-foreground md:rounded-pastel md:px-14 md:py-24">
        <h2 className="mx-auto max-w-[800px] text-[1.75rem] font-bold leading-[1.16] md:text-display-md">
          {m.home_cta_h()}
        </h2>
        <p className="mx-auto mt-5 max-w-[600px] text-[1rem] leading-[1.65] text-primary-foreground/85 md:text-body-lg md:leading-[1.65]">
          {m.home_cta_p()}
        </p>
        <button
          type="button"
          onClick={openFilePicker}
          className="mt-9 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-[16px] font-semibold text-ink transition-opacity hover:opacity-90"
        >
          {m.upload_browse()}
          <IconArrowRight className="size-4" />
        </button>
      </div>
    </section>
  );
}
