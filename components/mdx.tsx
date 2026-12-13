import defaultMdxComponents from 'fumadocs-ui/mdx';
import { Callout } from 'fumadocs-ui/components/callout';
import type { MDXComponents } from 'mdx/types';
import { BotMapPreview } from './bot-map-preview';
import { GatewayPreview } from './gateway-preview';
import { Installation } from './installation';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Callout,
    BotMapPreview,
    GatewayPreview,
    Installation,
    ...components,
  };
}
