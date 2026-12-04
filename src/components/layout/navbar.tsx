import { Link } from '@tanstack/react-router';
import Container from '@/components/layout/container';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { websiteConfig } from '@/config/website';
import { useScroll } from '@/hooks/use-scroll';
import { cn } from '@/lib/utils';
import { m } from '@/locale/paraglide/messages';

interface NavbarProps {
  scroll?: boolean;
}

function Brand() {
  return (
    <Link
      to="/"
      className="text-lg font-bold tracking-tight text-foreground"
    >
      {websiteConfig.metadata?.name}
    </Link>
  );
}

function NavLinks() {
  const links = [
    { title: m.nav_ai_clipping_tool(), href: '/ai-clipping-tool' },
    { title: m.nav_free_clipping_tool(), href: '/free-clipping-tool' },
    { title: m.nav_alternatives(), href: '/alternatives' },
    { title: m.nav_how_it_works(), href: '/how-it-works' },
  ];

  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            to={link.href}
            activeProps={{ className: 'text-foreground' }}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {link.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Navbar({ scroll = true }: NavbarProps) {
  const scrolled = useScroll(50);
  const showBarBg = scroll && scrolled;

  return (
    <header
      className={cn(
        'sticky inset-x-0 top-0 z-40 py-4 transition-all duration-300',
        showBarBg && 'border-b',
      )}
    >
      {showBarBg ? (
        <div
          className="absolute inset-0 z-0 bg-background/80 backdrop-blur-md"
          aria-hidden="true"
        />
      ) : null}
      <div className="relative z-10">
        <Container className="px-4">
          {/* 移动端：品牌和语言一行，导航折到第二行 */}
          <nav className="md:hidden">
            <div className="flex items-center justify-between gap-4">
              <Brand />
              <LocaleSwitcher />
            </div>
            <div className="mt-3">
              <NavLinks />
            </div>
          </nav>

          {/* 桌面端：一行三栏 */}
          <nav className="hidden items-center justify-between gap-6 md:flex">
            <Brand />
            <NavLinks />
            <LocaleSwitcher />
          </nav>
        </Container>
      </div>
    </header>
  );
}
