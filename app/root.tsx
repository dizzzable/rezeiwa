import { Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation, useNavigate } from 'react-router';
import { RootProvider } from 'fumadocs-ui/provider/react-router';
import SearchDialog from '@/components/search';
import { detectLanguage, language, localeKey, withLocale } from '@/lib/i18n';
import { providerFor } from '@/lib/translations';
import '@fontsource-variable/inter';
import './global.css';

export default function Root() {
  const location = useLocation();
  const lang = language(location.pathname);
  const navigate = useNavigate();
  const path = location.pathname.replace(/\/?$/, '/');
  return (
    <html lang={lang} className="dark" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#050506" />
        <link rel="icon" href="/favicon.svg" />
        <link rel="canonical" href={`https://rezeiwa.rest${path}`} />
        {['ru', 'en'].map((l) => (
          <link key={l} rel="alternate" hrefLang={l} href={`https://rezeiwa.rest${withLocale(l, path)}`} />
        ))}
        <script dangerouslySetInnerHTML={{ __html: detectLanguage }} />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-screen flex-col">
        <RootProvider
          theme={{ enabled: false }}
          i18n={{
            ...providerFor(lang),
            onLocaleChange(target) {
              try { localStorage.setItem(localeKey, target); } catch { /* Private browsing */ }
              void navigate((withLocale(target, path).replace(/\/$/, '') || '/') + location.search + location.hash);
            },
          }}
          search={{ SearchDialog }}
        >
          <Outlet />
        </RootProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
