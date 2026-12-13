export function GatewayPreview({ lang }: { lang: 'ru' | 'en' }) {
  const src = `/showcase/${lang}-checkout`;
  return (
    <a href={`${src}.png`} target="_blank" rel="noopener noreferrer">
      <picture className="gateway-preview">
        <source media="(max-width: 640px)" srcSet={`${src}-compact.png`} width={432} height={484} />
        <img
          src={`${src}.png`}
          width={1024}
          height={528}
          alt={lang === 'ru'
            ? '15 платёжных шлюзов в Rezeis. Platega в рублях выбран по умолчанию. Открыть полный снимок'
            : '15 payment gateways in Rezeis with Platega in RUB selected by default. Open full screenshot'}
        />
      </picture>
    </a>
  );
}
