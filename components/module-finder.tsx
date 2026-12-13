import { ArrowUpRight, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import './module-finder.css';

type Group = {
  title: string;
  entries: { title: string; href: string; text: string; description?: string }[];
};

function normalize(text: string) {
  return text.toLowerCase().replaceAll('ё', 'е').replace(/[-.,:?!]+/g, ' ').trim();
}

export function ModuleFinder({ lang, groups }: { lang: string; groups: Group[] }) {
  const ru = lang === 'ru';
  const [query, setQuery] = useState('');
  const words = normalize(query).split(/\s+/);
  const matches = groups.map(group => ({
    ...group,
    entries: group.entries.filter(entry => {
      const text = normalize(`${entry.title} ${entry.description ?? ''} ${entry.text}`);
      return words.every(word => text.includes(word));
    }),
  }));
  const count = matches.reduce((n, group) => n + group.entries.length, 0);
  return (
    <div className="module-finder not-prose">
      <label>
        <Search size={19} aria-hidden />
        <input type="search" value={query} onChange={e => setQuery(e.target.value)}
          aria-label={ru ? 'Поиск по модулям' : 'Search modules'}
          placeholder={ru ? 'Задания, выводы, /events…' : 'Quests, withdrawals, /events…'} />
      </label>
      <p role="status">{ru ? 'Найдено' : 'Results'}: {count}</p>
      {!count && <button type="button" onClick={() => setQuery('')}>
        {ru ? 'Сбросить поиск и показать все модули' : 'Clear search and show all modules'}
      </button>}
      {matches.map(group => group.entries.length > 0 && (
        <section key={group.title}>
          <h2>{group.title}</h2>
          {group.entries.map(entry => (
            <Link key={entry.href} to={entry.href}>
              <span>{entry.title}<small>{entry.description}</small></span>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}
