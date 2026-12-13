import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Check, ChevronRight, Copy, FileText, Minus, Network, Plus, Server, Terminal } from 'lucide-react';
import { application, network, proxies, proxyConfig, start, validDomain, type Proxy, type Service } from '@/lib/install';
import { withLocale } from '@/lib/i18n';
import './installation.css';

type Props = { lang: string; proxyOnly?: boolean };
const domains = ['panel.example.com', 'app.example.com', 'remna.example.com'];

function Code({ text, ru, label = 'Bash' }: { text: string; ru: boolean; label?: string }) {
  const [status, setStatus] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(ru ? 'Скопировано' : 'Copied');
    } catch {
      setStatus(ru ? 'Выделите текст вручную' : 'Select text manually');
    }
    setTimeout(() => setStatus(''), 2300);
  }
  return (
    <div className="install-code">
      <div><Terminal size={15} />{label}
        <button type="button" onClick={copy} aria-live="polite">
          {status || <><Copy size={15} />{ru ? 'Копировать' : 'Copy'}</>}
        </button>
      </div>
      <pre><code>{text}</code></pre>
    </div>
  );
}

function Step({ host, title, children }: { host: string; title: string; children: ReactNode }) {
  return (
    <li>
      <span className="install-host">{host}</span>
      <h3>{title}</h3>
      {children}
    </li>
  );
}

export function Installation({ lang, proxyOnly = false }: Props) {
  const ru = lang === 'ru';
  const t = (r: string, e: string) => ru ? r : e;
  const [layout, setLayout] = useState<'split' | 'single'>();
  const [proxy, setProxy] = useState<Proxy>();
  const [other, setOther] = useState<Proxy>();
  const [hosts, setHosts] = useState(['', '', '']);
  const split = layout === 'split';
  const [panel, app, remna] = hosts.map((s, i) => s.trim().toLowerCase() || domains[i]);
  const used = proxyOnly ? [panel, app] : [panel, app, remna];
  const valid = used.every(validDomain) && new Set(used).size === used.length;
  const cabinetProxy = split ? other ?? proxy : proxy;
  const vps1 = split ? 'VPS 1 · Rezeis' : 'VPS · Rezeis + Reiwa';
  const vps2 = split ? 'VPS 2 · Reiwa' : vps1;
  const code = (text: string, label?: string) => <Code key={text} text={text} label={label} ru={ru} />;
  const installProxy = (service: Service, selected: Proxy) => {
    const { commands, dir, config, certificates, base, downloads } =
      proxyConfig(service, selected, !split, panel, app);
    const domain = split ? service === 'rezeis' ? panel : app : `${panel} + ${app}`;
    const names = split ? [service === 'rezeis' ? panel : app] : [panel, app];
    const tls = `~/.acme.sh/acme.sh --issue --standalone --server letsencrypt \\\n  ${names.map(name => `-d '${name}'`).join(' ')} \\\n  --key-file '${certificates}/privkey.key' \\\n  --fullchain-file '${certificates}/fullchain.pem' \\\n  --reloadcmd 'cd ${dir} && if docker compose ps --status running -q | grep -q .; then docker compose restart; fi'`;
    return (
      <Step host={service === 'rezeis' ? vps1 : vps2} title={`${proxies[selected]} · ${domain}`}>
        <p>{t(`Отдельный Docker Compose в ${dir}. Команда скачает конфигурацию и docker-compose.yml, затем подставит домены в ${config}.`,
          `A separate Compose project in ${dir}. Download the configuration and docker-compose.yml, then apply your hostnames to ${config}.`)}</p>
        {code(commands)}
        <details>
          <summary>{t('Открыть файлы для ручной настройки', 'View the files for manual setup')}</summary>
          <p>{t(`Сохраните файлы в ${dir} под именами ниже.`, `Save the files under the following names in ${dir}.`)}</p>
          {downloads.map(([src, file]) => <a className="install-file" key={file} href={`${base}/${src}`} target="_blank" rel="noreferrer"><FileText size={15}/>{file}</a>)}
          <p>{split ? `REPLACE_WITH_YOUR_DOMAIN → ${domain}` : `PANEL_DOMAIN → ${panel} · APP_DOMAIN → ${app}`}</p>
        </details>
        <h4>{t('Получите сертификат', 'Issue a certificate')}</h4>
        <p>{split ? t('Сертификат только для этого VPS.', 'A certificate for this host only.') :
          t('Один сертификат на оба домена.', 'One certificate covering both domains.')} {t('Пути уже указаны в Compose. Если у вас есть сертификат, положите fullchain.pem и privkey.key в', 'Compose already mounts these paths. If you have a certificate, put fullchain.pem and privkey.key in')} <code>{certificates}/</code> {t('и пропустите выпуск.', 'and skip issuance.')}</p>
        <p>{t('Для standalone нужен свободный порт TCP 80, доступный из интернета при выпуске и продлении. DNS должен указывать прямо на этот VPS. В Cloudflare выберите DNS only. Если порт занят, используйте проверку через DNS.', 'Standalone requires a free, publicly reachable TCP port 80 for issuance and renewals. Point DNS directly at this host. Use DNS only in Cloudflare. If port 80 is busy, use DNS validation instead.')}</p>
        <details>
          <summary>{t('Установить acme.sh на Ubuntu / Debian', 'Install acme.sh on Ubuntu / Debian')}</summary>
          {code('apt update && apt install -y curl socat cron &&\nsystemctl enable --now cron &&\ncurl -fsSL https://get.acme.sh | sh')}
        </details>
        {code(tls)}
        <p>{t('Дождитесь успешного выпуска. При продлении acme.sh перезапустит работающий прокси.', 'Wait for successful issuance. On renewal acme.sh restarts the running proxy.')}</p>
        <h4>{t('Запустите прокси', 'Start the proxy')}</h4>
        {code(`cd ${dir} &&\n${start}`)}
      </Step>
    );
  };
  return (
    <div className="installer not-prose">
      <p>{t('Remnawave уже работает отдельно. Здесь выбираем, где разместить только Rezeis и Reiwa.',
        'Remnawave is already running separately. This choice only affects Rezeis and Reiwa.')}</p>
      <fieldset>
        <legend>{t('Где установить панель и кабинет?', 'Where will the panel and cabinet run?')}</legend>
        <div className="install-layouts">
          {(['split', 'single'] as const).map(value => {
            const two = value === 'split';
            const Icon = two ? Network : Server;
            return (
              <label key={value}>
                <input type="radio" name="layout" checked={layout === value} onChange={() => setLayout(value)} />
                <span className="install-head"><Icon size={21}/>{two ? t('Два VPS', 'Two VPSs') : t('Один VPS', 'One VPS')}</span>
                <span className="install-badge">{two ? t('Рекомендуем', 'Recommended') : t('Меньше расходов', 'Lower cost')}</span>
                <span className="install-map">{two ? 'VPS 1 · Rezeis\nVPS 2 · Reiwa' : 'VPS · Rezeis + Reiwa'}</span>
                <span><Plus size={17}/>{two ? t('Нагрузка на кабинет меньше влияет на панель и базу.', 'Cabinet traffic has less impact on the panel and database.') :
                  t('Один счёт, один прокси, локальная связь.', 'One bill, one proxy, local traffic.')}</span>
                <span><Minus size={17}/>{two ? t('Два сервера дороже. Между ними нужен HTTPS.', 'Two servers cost more and require HTTPS between them.') :
                  t('Общие ресурсы. При сбое недоступны оба сайта.', 'Shared resources. An outage takes down both sites.')}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {layout && <>
        <fieldset>
          <legend>{split ? t('Какой прокси установить на VPS 1?', 'Which proxy for VPS 1?') : t('Какой прокси использовать для обоих сайтов?', 'Which proxy for both sites?')}</legend>
          <div className="install-options">
            {(Object.keys(proxies) as Proxy[]).map(value =>
              <label key={value}><input type="radio" name="proxy" checked={value === proxy} onChange={() => setProxy(value)} />{proxies[value]}</label>)}
          </div>
          {split && proxy && <label className="install-select">
            {t('Прокси на VPS 2', 'Proxy on VPS 2')}
            <select value={other ?? ''} onChange={e => setOther((e.target.value || undefined) as Proxy | undefined)}>
              <option value="">{t('Такой же', 'Same')} · {proxies[proxy]}</option>
              {Object.entries(proxies).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>}
        </fieldset>
        {proxy && cabinetProxy && <>
          <fieldset>
            <legend>{t('Подставить свои домены', 'Use your own domains')}</legend>
            <p className="install-warning"><strong>{t('Рекомендация проекта:', 'Project recommendation:')}</strong> {t('не используйте домены .ru, .su и .рф для панели и кабинета.', 'avoid .ru, .su and .рф domains for the panel and cabinet.')}</p>
            <p>{t('Только имена, без https://. Можно оставить примеры для просмотра. Не вводите ключи или пароли.', 'Hostnames only, without https://. Leave blank to preview examples. Never enter keys or passwords.')}</p>
            <div className="install-domains">
              {['Rezeis','Reiwa','Remnawave'].slice(0,used.length).map((name,i)=>
                <label key={name}>{name}
                  <input type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} value={hosts[i]} placeholder={domains[i]}
                    onChange={e => setHosts(hosts.map((h,k) => k===i ? e.target.value : h))} />
                </label>)}
            </div>
            {!valid && <p role="alert">{t('Укажите разные домены без порта, пути и протокола. Для IDN используйте Punycode.', 'Use distinct hostnames without ports, paths or protocols. Use Punycode for IDNs.')}</p>}
          </fieldset>
          {valid && <>
            <h2>{t('Ваша инструкция', 'Your installation guide')}</h2>
            <div className="install-summary" aria-live="polite">
              <span>{panel} <ChevronRight size={16}/>{split ? 'VPS 1' : 'VPS'} · {proxies[proxy]}</span>
              <span>{app} <ChevronRight size={16}/>{split ? 'VPS 2' : 'VPS'} · {proxies[cabinetProxy]}</span>
            </div>
            {used.some((h,i)=>h===domains[i]) && <p><strong>{t('Пример.', 'Example.')}</strong> {t('До копирования замените адреса example.com выше.', 'Replace example.com hosts above before copying.')}</p>}
            <p>{t('Направьте DNS на указанные серверы. Освободите TCP-порт 443 для прокси. Сертификаты выпустим перед запуском.',
              'Point DNS at the servers above. Reserve TCP port 443 for the proxy. Issue certificates before starting it.')}</p>
            <p>{t('Команды для новой установки от root. При ошибке остановитесь. Чтобы выйти из логов, нажмите', 'Run as root on a fresh installation. Stop on errors. Leave the log view with')} <kbd>Ctrl+C</kbd> — {t('контейнеры продолжат работать.', 'containers keep running.')}</p>
            <ol>
              <Step host={split ? t('Оба сервера', 'Both hosts') : vps1} title={t('Подготовьте Docker', 'Prepare Docker')}>
                <p>{t('Если Docker уже установлен, пропустите установку. Быстрый вариант для чистой тестовой машины:', 'Skip installation if Docker is present. Quick setup for a fresh test host:')}</p>
                {code('curl -fsSL https://get.docker.com | sh')}
                <p>{t('Для рабочего сервера Docker рекомендует', 'For production Docker recommends')} <a href="https://docs.docker.com/engine/install/">{t('установку из репозитория', 'the package repository')}</a>. {t('Проверьте Compose и создайте сеть один раз на каждом VPS.', 'Check Compose and create the network once per VPS.')}</p>
                {code(`docker compose version\n${network}`)}
              </Step>
              {!proxyOnly && <Step host={vps1} title={t('Установите Rezeis', 'Install Rezeis')}>
                <p>{t('Скачайте Compose и шаблон .env. Команда создаст пароли и ключи через OpenSSL. Не повторяйте генерацию на действующей панели.', 'Download Compose and the .env template. OpenSSL generates passwords and keys. Never regenerate them for a running panel.')}</p>
                {code(application('rezeis'))}
                {code('cd /opt/rezeis && nano .env')}
                <p>{t('Измените существующие строки. Токен и секрет вебхука возьмите из Remnawave. Порт оставьте пустым.', 'Edit the existing lines. Use your Remnawave API token and webhook secret. Leave the port empty.')}</p>
                {code(`REZEIS_DOMAIN=${panel}\nADMIN_CORS_ORIGINS=https://${panel}\nREIWA_URL=${split ? `https://${app}` : 'http://reiwa:5000'}\nREMNAWAVE_HOST=${remna}\nREMNAWAVE_PORT=\nREMNAWAVE_TOKEN=<${t('токен Remnawave','Remnawave token')}>\nREMNAWAVE_WEBHOOK_SECRET=<${t('WEBHOOK_SECRET_HEADER из Remnawave','WEBHOOK_SECRET_HEADER from Remnawave')}>`, '.env')}
                <p>{t('Сохраните для Reiwa значения REZEIS_INTERNAL_SHARED_SECRET и WEBHOOK_SECRET_HEADER из этого файла. В nano: Ctrl+O, Enter, Ctrl+X.', 'Keep REZEIS_INTERNAL_SHARED_SECRET and WEBHOOK_SECRET_HEADER from this file for Reiwa. In nano: Ctrl+O, Enter, Ctrl+X.')}</p>
                {code(start)}
                <p>{t('Compose сам скачает образ и запустит миграции. Дождитесь готовности панели.', 'Compose downloads the image. The panel runs migrations on startup. Wait until it is ready.')}</p>
              </Step>}
              {installProxy('rezeis', proxy)}
              {!proxyOnly && <>
                <Step host={vps1} title={t('Создайте владельца и API-токен', 'Create the owner and API token')}>
                  <p>{t('Откройте', 'Open')} <code>https://{panel}</code>. {t('Зарегистрируйте первого владельца и войдите. В разделе «Настройки → API-токены» выпустите токен для Reiwa. Это REZEIS_TOKEN, не токен Remnawave.', 'Register the first owner and sign in. In Settings → API tokens issue a token for Reiwa. This is REZEIS_TOKEN, not the Remnawave token.')}</p>
                  <p>{t('В Remnawave укажите адрес вебхука', 'In Remnawave use webhook URL')} <code>https://{panel}/api/webhook/remnawave</code>.</p>
                </Step>
                <Step host={vps2} title={t('Установите Reiwa и бота', 'Install Reiwa and the bot')}>
                  <p>{split ? t('Перейдите на второй VPS. Здесь уже должны быть Docker и сеть из шага 1.', 'Switch to VPS 2. Docker and the network from step 1 must be ready.') : t('Оставайтесь на этом VPS. Для Reiwa нужен свой каталог.', 'Stay on this host. Give Reiwa its own directory.')}</p>
                  {code(application('reiwa'))}
                  {code('cd /opt/reiwa && nano .env')}
                  <p>{t('Скопируйте оба секрета из Rezeis без изменений. Данные бота выдаёт @BotFather. Замените все значения в угловых скобках.', 'Copy both secrets from Rezeis exactly. Get the bot details from @BotFather. Replace all angle-bracket placeholders.')}</p>
                  {code(`REIWA_DOMAIN=${app}\nREZEIS_HOST=${split ? panel : 'rezeis'}\nREZEIS_PORT=8000\nREZEIS_TOKEN=<${t('API-токен из Rezeis','API token issued by Rezeis')}>\nREZEIS_INTERNAL_SHARED_SECRET=<${t('одноимённый ключ Rezeis','same key from Rezeis')}>\nREZEIS_WEBHOOK_SECRET=<WEBHOOK_SECRET_HEADER ${t('из','from')} Rezeis>\nBOT_TOKEN=<BotFather>\nBOT_USERNAME=<${t('имя без @','name without @')}>\nBOT_SUPPORT_USERNAME=<${t('имя поддержки','support username')}>\nBOT_DEV_ID=<${t('числовой Telegram ID','numeric Telegram ID')}>`, '.env')}
                  {code(start)}
                </Step>
              </>}
              {split && installProxy('reiwa', cabinetProxy)}
              <Step host="HTTPS" title={t('Проверьте результат', 'Verify the result')}>
                <p>{t('После запуска обоих приложений проверьте каждый адрес.', 'After both apps start, check each address.')}</p>
                {code(`curl -fsS -o /dev/null -w '%{http_code}\\n' https://${panel}/\ncurl -fsS -o /dev/null -w '%{http_code}\\n' https://${app}/`)}
                <p><Check size={18}/>{t('Ожидайте 200 или перенаправление. Войдите в панель, откройте кабинет и отправьте боту /start.', 'Expect 200 or a redirect. Sign in to the panel, open the cabinet and send /start to the bot.')}</p>
                <p>{t('При 502 проверьте docker compose ps в каталоге приложения и сеть прокси. При 401 проверьте REZEIS_TOKEN и оба общих секрета.', 'For 502 check docker compose ps in the app directory and the proxy network. For 401 verify REZEIS_TOKEN and both shared secrets.')}</p>
                <p><Link to={withLocale(lang,'/docs/getting-started/first-subscription')}>{t('Дальше: первая подписка без оплаты', 'Next: first subscription without payment')}</Link></p>
                <Link to={withLocale(lang,'/docs/guide/troubleshooting')}>{t('Если что-то не работает', 'Troubleshooting')}</Link>
                {' · '}<Link to={withLocale(lang,'/docs/getting-started/environment')}>{t('Справочник переменных', 'Environment reference')}</Link>
              </Step>
            </ol>
          </>}
        </>}
      </>}
    </div>
  );
}
