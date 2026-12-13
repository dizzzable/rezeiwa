import { defineDocs } from 'fumadocs-mdx/macro';
import { loader } from 'fumadocs-core/source';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { lucideIconsPlugin } from 'fumadocs-core/source/plugins/lucide-icons';
import { i18n } from './i18n';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    // navTitle — короткая подпись для сайдбара, где длинный заголовок ломает строку;
    // на самой странице остаётся полный title.
    schema: pageSchema.extend({
      navTitle: pageSchema.shape.title.optional(),
      moduleGroup: pageSchema.shape.title.optional(),
    }),
  },
  meta: {
    schema: metaSchema,
  },
});

export const docsClient = docs.client();

export const source = loader({
  baseUrl: '/docs',
  i18n,
  source: docs.toFumadocsSource(),
  // `icon:` во frontmatter страницы называет иконку lucide.
  plugins: [lucideIconsPlugin()],
});
