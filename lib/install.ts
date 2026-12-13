export const proxies = {
  nginx: 'Nginx',
  caddy: 'Caddy',
  angie: 'Angie',
  traefik: 'Traefik',
};
export type Proxy = keyof typeof proxies;
export type Service = 'rezeis' | 'reiwa';

const raw = 'https://raw.githubusercontent.com/dizzzable';
export const start = 'docker compose up -d && docker compose logs -f -t';
export const network = `docker network inspect remnawave-network >/dev/null 2>&1 || docker network create remnawave-network`;

// Domains are interpolated into shell commands. Only accept bare DNS names.
export function validDomain(host: string) {
  const labels = host.split('.');
  return host.length <= 253 && labels.length > 1 && /[a-z]/.test(labels.at(-1)!) &&
    labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
}

function download(base: string, files: [string, string][]) {
  return [`base=${base}`, ...files.map(([src, dest]) => `curl -fsSL "$base/${src}" -o ${dest}`)].join(' &&\n');
}

export function application(service: Service) {
  const panel = service === 'rezeis';
  const dir = `/opt/${service}`;
  const base = `${raw}/${service}/main${panel ? '/rezeis-admin' : ''}`;
  const keys = panel
    ? ['DATABASE_PASSWORD', 'REDIS_PASSWORD', 'REZEIS_CRYPT_KEY', 'REZEIS_INTERNAL_SHARED_SECRET', 'WEBHOOK_SECRET_HEADER']
    : ['REDIS_PASSWORD'];
  return `mkdir ${dir} && cd ${dir} &&\n` +
    `umask 077 &&\n${download(base, [['docker-compose.yml', 'docker-compose.yml'], ['.env.example', '.env']])} &&\n` +
    `for key in ${keys.join(' ')}; do\n` +
    `  value=$(openssl rand -hex 32) && sed -i "s|^$key=.*|$key=$value|" .env || break\n` +
    `done\nunset value`;
}

export function proxyConfig(service: Service, proxy: Proxy, combined: boolean, panel: string, app: string) {
  const dir = `/opt/${service}/${proxy}`;
  const base = combined
    ? `${raw}/rezeis/main/rezeis-admin/deploy/proxies/${proxy}-combined`
    : `${raw}/${service}/main/deploy/proxies/${proxy}`;
  const traefik = proxy === 'traefik';
  const config = traefik ? `config/${combined ? 'dynamic' : service}.yml`
    : proxy === 'caddy' ? 'Caddyfile' : `${proxy}.conf`;
  const files = traefik ? ['traefik.yml', config, ...combined ? [] : ['config/tls.yml']] : [config];
  const downloads: [string, string][] = files.map(f => [combined ? `${f}.example` : f, f]);
  downloads.push(['docker-compose.yml', 'docker-compose.yml']);
  const certs = !combined && (traefik || proxy === 'caddy');
  const replace = combined
    ? `s/PANEL_DOMAIN/${panel}/g; s/APP_DOMAIN/${app}/g`
    : `s/REPLACE_WITH_YOUR_DOMAIN/${service === 'rezeis' ? panel : app}/g`;
  const commands = [
    `mkdir ${dir}`, `cd ${dir}`,
    ...traefik ? ['mkdir config'] : [],
    ...certs ? ['mkdir certs'] : [],
    download(base, downloads),
    `sed -i '${replace}' ${config}`,
  ];
  return {
    dir, config, base, downloads, commands: commands.join(' &&\n'),
    certificates: dir + (certs ? '/certs' : ''),
  };
}
