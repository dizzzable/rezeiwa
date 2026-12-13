import type { Config } from '@react-router/dev/config';
import { glob } from 'node:fs/promises';

export default {
  ssr: false,
  async prerender() {
    const paths = ['/', '/en', '/api/search.json'];
    for await (const entry of glob('**/*.mdx', { cwd: 'content/docs' })) {
      const language = entry.endsWith('.en.mdx') ? '/en' : '';
      const slug = entry.replaceAll('\\', '/').replace(/(?:\.en)?\.mdx$/, '').replace(/(^|\/)index$/, '');
      paths.push(`${language}/docs${slug ? `/${slug}` : ''}`);
    }
    return paths;
  },
} satisfies Config;
