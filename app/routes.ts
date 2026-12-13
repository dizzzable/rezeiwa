import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('home.tsx'),
  route('en', 'home.tsx', { id: 'home-en' }),
  route('docs/*', 'docs.tsx'),
  route('en/docs/*', 'docs.tsx', { id: 'docs-en' }),
  route('api/search.json', 'search.ts'),
] satisfies RouteConfig;
