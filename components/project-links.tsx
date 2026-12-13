import { Star } from 'lucide-react';

export function ProjectLinks({ lang }: { lang: string }) {
  const ru = lang === 'ru';
  return (
    <aside className="project-links">
      <span>{ru ? 'Нравится проект? Поставьте звезду на GitHub' : 'Enjoy the project? Give it a star on GitHub'}</span>
      {['Rezeis', 'Reiwa'].map((name) => (
        <a key={name} href={`https://github.com/dizzzable/${name.toLowerCase()}`} target="_blank" rel="noopener noreferrer"
          aria-label={ru ? `Поставить звезду ${name} на GitHub` : `Star ${name} on GitHub`}>
          <Star size={16} aria-hidden />{name}
        </a>
      ))}
    </aside>
  );
}
