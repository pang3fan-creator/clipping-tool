import { Link } from '@tanstack/react-router';
import { websiteConfig } from '@/config/website';
import { m } from '@/locale/paraglide/messages';
import { Routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

export function Footer({ className }: React.HTMLAttributes<HTMLElement>) {
  const groups = [
    {
      title: m.nav_pages(),
      links: [
        { title: m.nav_ai_clipping_tool(), to: '/ai-clipping-tool' },
        { title: m.nav_free_clipping_tool(), to: '/free-clipping-tool' },
        { title: m.nav_alternatives(), to: '/alternatives' },
        { title: m.nav_how_it_works(), to: '/how-it-works' },
      ],
    },
    {
      title: m.nav_legal(),
      links: [
        { title: m.nav_privacy_policy_title(), to: Routes.PrivacyPolicy },
        { title: m.nav_terms_of_service_title(), to: Routes.TermsOfService },
        { title: m.nav_cookie_policy_title(), to: Routes.CookiePolicy },
      ],
    },
  ];

  const linkClass =
    'text-[15px] leading-[1.6] text-muted-foreground transition-colors hover:text-foreground';
  const groupTitle =
    'text-[13px] font-bold uppercase leading-[1.45] text-muted-foreground';

  return (
    <footer className={cn('border-t border-hairline', className)}>
      <div className="mx-auto w-full max-w-[1200px] px-6">
        <div className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:gap-8 md:py-16">
          <div className="max-w-[320px]">
            <Link
              to="/"
              className="font-display text-[19px] font-bold tracking-[-0.01em] text-foreground"
            >
              {websiteConfig.metadata?.name}
            </Link>
            <p className="mt-3 text-[15px] leading-[1.6] text-muted-foreground">
              {m.footer_tagline()}
            </p>
          </div>

          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className={groupTitle}>{group.title}</p>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={linkClass}>
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="border-t border-hairline py-6">
          <span className="text-[13px] text-muted-foreground">
            &copy; {new Date().getFullYear()}{' '}
            {websiteConfig.metadata?.name}. {m.footer_rights_reserved()}
          </span>
        </div>
      </div>
    </footer>
  );
}
