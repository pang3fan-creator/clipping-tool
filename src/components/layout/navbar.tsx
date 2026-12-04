import { Link } from '@tanstack/react-router';
import Container from '@/components/layout/container';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { websiteConfig } from '@/config/website';
import { useScroll } from '@/hooks/use-scroll';
import { cn } from '@/lib/utils';

interface NavbarProps {
  scroll?: boolean;
}

/**
 * 顶部导航。第一版只有品牌名和语言切换：内页还没做，
 * 不做指向 404 的链接。内页上线后再把导航项加回来。
 */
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
          <nav className="flex items-center justify-between gap-4">
            <Link
              to="/"
              className="text-lg font-bold tracking-tight text-foreground"
            >
              {websiteConfig.metadata?.name}
            </Link>
            <LocaleSwitcher />
          </nav>
        </Container>
      </div>
    </header>
  );
}
