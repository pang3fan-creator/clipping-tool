import { Clipper } from '@/components/tool/clipper';
import { m } from '@/locale/paraglide/messages';

export function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col items-center px-6 pt-16 pb-24 text-center md:pt-24">
      <h1 className="max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-balance md:text-7xl">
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
    </main>
  );
}
