import { Suspense, use } from 'react';
import { Link } from 'react-router';
import { useFumadocsLoader } from 'fumadocs-core/source/client';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { getMDXComponents } from '@/components/mdx';
import { ModuleFinder } from '@/components/module-finder';
import { ProjectLinks } from '@/components/project-links';
import { language, withLocale } from '@/lib/i18n';
import { baseOptions } from '@/lib/layout.shared';
import { docsClient, source } from '@/lib/source';
import type { Route } from './+types/docs';

export async function loader({ request, params }: Route.LoaderArgs) {
  const lang = language(new URL(request.url).pathname);
  const page = source.getPage((params['*'] ?? '').split('/').filter(Boolean), lang);
  if (!page) throw new Response('Not found', { status: 404 });
  const modules = page.slugs.join('/') === 'modules' ? await moduleDirectory(lang) : [];
  return {
    modules,
    lang,
    path: page.path,
    title: page.data.title,
    description: page.data.description,
    pageTree: await source.serializePageTree(source.getPageTree(lang)),
  };
}

async function moduleDirectory(lang: string) {
  const pages = source.getPages(lang);
  const guides = pages.filter(p => p.data.moduleGroup);
  const groups = pages.filter(p => p.slugs[0] === 'modules' && p.slugs.length === 2);
  return Promise.all(groups.map(async group => {
    const entries = await Promise.all(guides.filter(p => p.data.moduleGroup === group.slugs[1]).map(async guide => {
      const { contents, headings } = await guide.data.structuredData();
      // Related links should not make an unrelated guide match its neighbour's title.
      const related = headings.find(h => ['Связанные инструкции', 'Related guides'].includes(h.content));
      const text = contents.filter(c => !related || c.heading !== related.id).map(c => c.content).join(' ');
      return { title: guide.data.title, href: guide.url, description: guide.data.description, text };
    }));
    return { title: group.data.title, entries };
  }));
}

function Article({ path, title, description, lang, modules }: Omit<Route.ComponentProps['loaderData'], 'pageTree'>) {
  const page = docsClient.getPage(path);
  if (!page) throw new Error(`Missing article: ${path}`);
  const { toc } = use(page.load());
  const Body = page.body;
  return (
    <DocsPage key={path} toc={toc}>
      <title>{`${title} — Rezeis / Reiwa`}</title>
      <meta name="description" content={description} />
      <DocsTitle>{title}</DocsTitle>
      <DocsDescription>{description}</DocsDescription>
      <DocsBody>
        <Body components={getMDXComponents({
          ModuleFinder: () => <ModuleFinder lang={lang} groups={modules} />,
          ...(path.includes('modules/how-to/') ? {
            img: ({ src, alt }: React.ComponentProps<'img'>) => (
              <a className="module-shot" href={src} target="_blank" rel="noopener noreferrer">
                <img className="rounded-lg" src={src} alt={alt} />
              </a>
            ),
          } : {}),
          a: ({ href, ref, ...props }) => {
            if (!href || !/^\/(?:en\/)?docs(?:[/?#]|$)/.test(href)) {
              return <a {...props} ref={ref} href={href} />;
            }
            const to = withLocale(lang, href).replace(/\/(?=[?#]|$)/, '');
            return <Link {...props} ref={ref} to={to} />;
          },
        })} />
      </DocsBody>
      <ProjectLinks lang={lang} />
    </DocsPage>
  );
}

export default function Docs({ loaderData }: Route.ComponentProps) {
  const { pageTree, ...article } = useFumadocsLoader(loaderData);
  return (
    <DocsLayout {...baseOptions(article.lang)} tree={pageTree}>
      <Suspense fallback={null}>
        <Article {...article} />
      </Suspense>
    </DocsLayout>
  );
}
