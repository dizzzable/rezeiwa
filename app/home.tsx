import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { MarkGithubIcon } from '@primer/octicons-react';
import { ArrowRight, ArrowUpRight, BookOpen, ChartColumn, ChevronDown, CreditCard, Globe, LayoutDashboard, Library, Monitor, Moon, Network, Package, Route, Search, Server, Smartphone, Sun, UserRound, Workflow } from 'lucide-react';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { BotMapPreview } from '@/components/bot-map-preview';
import { GatewayPreview } from '@/components/gateway-preview';
import { ProjectLinks } from '@/components/project-links';
import { language, withLocale } from '@/lib/i18n';

export default function Home() {
  const lang = language(useLocation().pathname);
  const ru = lang === 'ru';
  const { setOpenSearch } = useSearchContext();
  const { onChange } = useI18n();
  const [active, setActive] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [light, setLight] = useState(false);
  const link = (s: string) => withLocale(lang, `/docs/${s}`.replace(/\/$/, ''));
  const start = ru ? 'Быстрый старт' : 'Quick start';
  const all = ru ? 'Все разделы' : 'All topics';
  const description = ru ? 'Rezeis — панель для тарифов, платежей и подписок.' : 'Rezeis manages plans, payments and subscriptions.';
  const slides = [
    ['dashboard', ru ? 'Панель' : 'Panel', ru ? 'Обзор подписок и платежей в Rezeis' : 'Subscriptions and payments in Rezeis', LayoutDashboard],
    ['analysis', ru ? 'Аналитика' : 'Analytics', ru ? 'Выручка и динамика подписок' : 'Revenue and subscription trends', ChartColumn],
    ['plans', ru ? 'Тарифы' : 'Plans', ru ? 'Каталог тарифов в Rezeis' : 'Plan catalog in Rezeis', Package],
    ['checkout', ru ? 'Платежи' : 'Payments', ru ? 'Платёжные шлюзы в Rezeis' : 'Payment gateways in Rezeis', CreditCard],
    ['cabinet', ru ? 'Кабинет' : 'Cabinet', ru ? 'Подписка и устройства в Reiwa' : 'Subscription and devices in Reiwa', UserRound],
    ['flow', ru ? 'Карта бота' : 'Bot map', ru ? 'Пример меню, уведомлений и переходов в Mini App' : 'Sample menu, notifications and Mini App links', Workflow],
  ] as const;
  const [image, , caption] = slides[active];
  const cabinet = image === 'cabinet';
  const device = mobile ? 'mobile' : 'desktop';
  const src = `/showcase/${lang}-${image}${cabinet ? `-${device}${light ? '-light' : ''}` : ''}.png`;
  return (
    <main className="showcase">
      <title>{ru ? 'Rezeis и Reiwa — документация' : 'Rezeis and Reiwa — documentation'}</title>
      <meta name="description" content={description} />
      <nav>
        <Link className="wordmark" to={withLocale(lang, '/')}>
          <img src="/rezeis.svg" alt="" />Rezeis <span>/</span> <img src="/reiwa.svg" alt="" />Reiwa
        </Link>
        <Link className="wide" to={link('getting-started/installation/')}><BookOpen size={17} aria-hidden />{start}</Link>
        <Link className="wide" to={link('')}><Library size={17} aria-hidden />{all}</Link>
        <button onClick={() => setOpenSearch(true)} aria-label={ru ? 'Поиск' : 'Search'}><Search size={19}/><kbd className="wide">Ctrl K</kbd></button>
        <button onClick={() => onChange?.(ru ? 'en' : 'ru')} aria-label={ru ? 'English' : 'Русский'}><Globe size={18}/>{ru ? 'EN' : 'RU'}</button>
      </nav>
      <header>
        <small>{ru ? 'Интеграция с панелью Remnawave' : 'Remnawave panel integration'}</small>
        <h1>{ru ? 'Запустите свой сервис' : 'Launch your VPN'}<br/>{ru ? 'VPN-подписок' : 'subscription service'}</h1>
        <p>{description}<br/>{ru ? 'Reiwa — личный кабинет и Telegram-бот для клиентов.' : 'Reiwa gives customers a web cabinet and a Telegram bot.'}</p>
        <div className="actions">
          <Link to={link('getting-started/installation/')}><BookOpen size={18}/>{start}<ArrowRight className="wide" size={18}/></Link>
          <button popoverTarget="github-projects">
            <MarkGithubIcon size={19} />GitHub<ChevronDown size={16} aria-hidden />
          </button>
          <Link className="all-topics" to={link('modules')}><Library size={18}/>{ru ? 'Модули' : 'Modules'}</Link>
        </div>
        <div id="github-projects" popover="auto">
          <ProjectLinks lang={lang} />
        </div>
      </header>
      <div className="views" role="group" aria-label={ru ? 'Интерфейс' : 'Preview'}>
        {slides.map(([id, name, , Icon], i) => (
          <button key={id} aria-pressed={i === active} onClick={() => setActive(i)}>
            <Icon size={17} aria-hidden />{name}
          </button>
        ))}
      </div>
      <figure>
        {cabinet && (
          <div className="cabinet-modes">
          <div className="devices" role="group" aria-label={ru ? 'Вид кабинета' : 'Cabinet view'}>
            <button aria-pressed={!mobile} onClick={() => setMobile(false)}>
              <Monitor size={17} aria-hidden />{ru ? 'Компьютер' : 'Desktop'}
            </button>
            <button aria-pressed={mobile} onClick={() => setMobile(true)}>
              <Smartphone size={17} aria-hidden />{ru ? 'Телефон' : 'Mobile'}
            </button>
          </div>
          <div className="devices" role="group" aria-label={ru ? 'Тема Reiwa' : 'Reiwa theme'}>
            <button aria-pressed={!light} onClick={() => setLight(false)}>
              <Moon size={17} aria-hidden />{ru ? 'Тёмная' : 'Dark'}
            </button>
            <button aria-pressed={light} onClick={() => setLight(true)}>
              <Sun size={17} aria-hidden />{ru ? 'Светлая' : 'Light'}
            </button>
          </div>
          </div>
        )}
        {image === 'flow' ? <BotMapPreview lang={lang} /> : image === 'checkout' ? <GatewayPreview lang={lang} /> : (
          <a href={src} target="_blank" rel="noopener noreferrer">
            <img className={cabinet ? `cabinet-${device}` : undefined} src={src} alt={caption} />
          </a>
        )}
        <figcaption>
          {caption}
          {cabinet && <Link to={link('modules/how-to/branding')}>
            {ru ? 'Reiwa · Стандартная — как настроить' : 'Reiwa · Default — setup guide'}<ArrowRight size={16}/>
          </Link>}
          {image === 'flow' && (
            <Link to={link('bot/bot-map/')}>
              {ru ? 'Как читать карту бота' : 'How to read the bot map'}<ArrowRight size={16} aria-hidden />
            </Link>
          )}
          {image === 'checkout' && (
            <Link to={link('panel/gateways/')}>
              {ru ? 'Все 18 шлюзов и валюты' : 'All 18 gateways and currencies'}<ArrowRight size={16} aria-hidden />
            </Link>
          )}
        </figcaption>
      </figure>
      <h2>{ru ? 'С чего начать' : 'Where to start'}</h2>
      <div className="topics">
        <a href="https://docs.rw/overview/quick-start/"><Network/>{ru ? 'Подготовить Remnawave' : 'Prepare Remnawave'}<ArrowUpRight/></a>
        <Link to={link('getting-started/installation/')}><Server/>{ru ? 'Выбрать размещение' : 'Choose a layout'}<ArrowRight/></Link>
        <Link to={link('getting-started/proxies/')}><Route/>{ru ? 'Настроить HTTPS' : 'Set up HTTPS'}<ArrowRight/></Link>
      </div>
      <Link className="browse" to={link('modules')}><Library size={18}/>{ru ? 'Справочник модулей' : 'Module directory'}<ArrowRight size={16}/></Link>
      <Link className="browse" to={link('')}><BookOpen size={18}/>{all}<ArrowRight size={16}/></Link>
    </main>
  );
}
