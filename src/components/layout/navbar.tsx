import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { IconMenu2 } from '@tabler/icons-react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { websiteConfig } from '@/config/website';
import { useScroll } from '@/hooks/use-scroll';
import { cn } from '@/lib/utils';
import { m } from '@/locale/paraglide/messages';

interface NavbarProps {
  scroll?: boolean;
}

const NAV_LINKS = [
  ['nav_ai_clipping_tool', '/ai-clipping-tool'],
  ['nav_free_clipping_tool', '/free-clipping-tool'],
  ['nav_alternatives', '/alternatives'],
  ['nav_how_it_works', '/how-it-works'],
] as const;

function Brand() {
  return (
    <Link
      to="/"
      className="font-display text-[19px] font-bold tracking-[-0.01em] text-foreground"
    >
      {websiteConfig.metadata?.name}
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <ul className="flex flex-col gap-1 md:flex-row md:items-center md:gap-7">
      {NAV_LINKS.map(([key, href]) => (
        <li key={href}>
          <Link
            to={href}
            onClick={onNavigate}
            activeProps={{ className: 'text-foreground' }}
            className="block py-2 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground md:py-0"
          >
            {m[key]()}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** 导航栏右侧只有一个动作：回到工具。DESIGN.md 的 nav-bar 只留一个主按钮。 */
function ToolCta({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn(
        buttonVariants({ size: 'xl' }),
        'h-11 px-6 text-[15px]',
        className,
      )}
    >
      {m.page_cta_use_tool()}
    </Link>
  );
}

export function Navbar({ scroll = true }: NavbarProps) {
  const scrolled = useScroll(50);
  const showBarBg = scroll && scrolled;
  const [open, setOpen] = useState(false);

  return (
    <header
      className={cn(
        'sticky inset-x-0 top-0 z-40 transition-all duration-300',
        showBarBg && 'border-b border-hairline',
      )}
    >
      {showBarBg ? (
        <div
          className="absolute inset-0 z-0 bg-background"
          aria-hidden="true"
        />
      ) : null}

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-6 py-4">
        <Brand />

        <nav aria-label={m.nav_pages()} className="hidden md:block">
          <NavLinks />
        </nav>

        <div className="hidden md:block">
          <ToolCta />
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label={m.nav_pages()}
                className="md:hidden"
              />
            }
          >
            <IconMenu2 className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-[86%] gap-6 p-6">
            <SheetHeader className="p-0">
              <SheetTitle className="font-display text-[19px] font-bold">
                {websiteConfig.metadata?.name}
              </SheetTitle>
            </SheetHeader>
            <nav aria-label={m.nav_pages()}>
              <NavLinks onNavigate={() => setOpen(false)} />
            </nav>
            <ToolCta className="w-full" />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
