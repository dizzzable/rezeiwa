import { createFromSource } from 'fumadocs-core/search/server';
import { source } from '@/lib/source';

const search = createFromSource(source);

export function loader() {
  return search.staticGET();
}
