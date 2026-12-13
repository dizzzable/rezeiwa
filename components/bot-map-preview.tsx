import { ExternalLink, Scan, ZoomIn } from 'lucide-react';
import { useState } from 'react';

export function BotMapPreview({ lang }: { lang: 'ru' | 'en' }) {
  const [zoom, setZoom] = useState(false);
  const ru = lang === 'ru';
  const src = `/showcase/${lang}-flow.png`;
  const alt = ru
    ? 'Пример карты: экраны бота и главное меню слева, уведомления и переходы в Mini App справа'
    : 'Sample map: bot screens and main menu on the left, notifications and Mini App links on the right';
  return (
    <div className="bot-preview not-prose">
      <div className="bot-tools" role="group" aria-label={ru ? 'Масштаб карты' : 'Map zoom'}>
        <button type="button" aria-pressed={!zoom} onClick={() => setZoom(false)}>
          <Scan size={16} aria-hidden />{ru ? 'Вся схема' : 'Overview'}
        </button>
        <button type="button" aria-pressed={zoom} onClick={() => setZoom(true)}>
          <ZoomIn size={16} aria-hidden />{ru ? 'Крупно' : 'Zoom in'}
        </button>
        <a href={src} target="_blank" rel="noopener noreferrer" aria-label={ru ? 'Открыть схему в новой вкладке' : 'Open map in a new tab'}>
          <ExternalLink size={16} aria-hidden />
        </a>
      </div>
      <div className="bot-canvas" data-zoom={zoom} key={String(zoom)}
        tabIndex={zoom ? 0 : undefined} role="region" aria-label={ru ? 'Карта бота' : 'Bot map'}
        ref={node => {
          // Centre the sample main menu when opening the full-resolution map.
          if (node && zoom) {
            node.scrollLeft = 626 - node.clientWidth / 2;
            if (node.clientWidth < 640) node.scrollTop = 114;
          }
        }}>
        <img src={src} width={2048} height={958} alt={alt} />
      </div>
      {zoom && <small>{ru ? 'Прокрутите карту вправо до уведомлений и Mini App.' : 'Scroll right to see notifications and Mini App screens.'}</small>}
    </div>
  );
}
