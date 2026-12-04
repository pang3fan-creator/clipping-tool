import { Link, useLocation } from '@tanstack/react-router';
import Container from '@/components/layout/container';
import { websiteConfig } from '@/config/website';
import { m } from '@/locale/paraglide/messages';
import { Routes } from '@/lib/routes';
import { getPathWithLocale } from '@/lib/urls';
import { cn } from '@/lib/utils';

export function Footer({ className }: React.HTMLAttributes<HTMLElement>) {
  // 语言切换的按钮是 JS 下拉，爬虫看不到 /zh/ 入口，这里补一对真链接
  const pathname = useLocation().pathname;
  const toolLinks = [
    { title: m.nav_ai_clipping_tool(), to: '/ai-clipping-tool' },
    { title: m.nav_free_clipping_tool(), to: '/free-clipping-tool' },
    { title: m.nav_alternatives(), to: '/alternatives' },
    { title: m.nav_how_it_works(), to: '/how-it-works' },
  ];

  const legalLinks = [
    { title: m.nav_privacy_policy_title(), to: Routes.PrivacyPolicy },
    { title: m.nav_terms_of_service_title(), to: Routes.TermsOfService },
    { title: m.nav_cookie_policy_title(), to: Routes.CookiePolicy },
  ];

  const linkClass =
    'text-sm text-muted-foreground transition-colors hover:text-foreground';

  return (
    <footer className={cn('border-t', className)}>
      <Container className="px-4">
        <div className="flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Link
              to="/"
              className="text-lg font-bold tracking-tight text-foreground"
            >
              {websiteConfig.metadata?.name}
            </Link>
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              {m.footer_tagline()}
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:gap-14">
            <nav>
              <ul className="space-y-2">
                {toolLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={linkClass}>
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav>
              <ul className="space-y-2">
                {legalLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={linkClass}>
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t py-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()}{' '}
            {websiteConfig.metadata?.name}. {m.footer_rights_reserved()}
          </span>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-muted-foreground">
              {m.footer_language()}
            </span>
            <a href={getPathWithLocale(pathname, 'en')} hrefLang="en" className={linkClass}>
              English
            </a>
            <a href={getPathWithLocale(pathname, 'zh')} hrefLang="zh-CN" className={linkClass}>
              中文
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
