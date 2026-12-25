import { useEffect } from 'react';
import { siteUrl } from '@/lib/supabase';

export interface SeoOptions {
  title: string;
  description?: string;
  /** Absolute or root-relative image URL. */
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  /** Structured data (schema.org) injected as JSON-LD for this page. */
  jsonLd?: Record<string, unknown> | null;
}

function upsertMeta(selector: string, attrs: Record<string, string>): void {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attrs).forEach(([key, value]) => element?.setAttribute(key, value));
}

/**
 * Lightweight document-head manager for a client-rendered SPA.
 * Sets title, description, canonical, Open Graph / Twitter tags and optional JSON-LD.
 */
export function useSeo({ title, description, image, type = 'website', noindex = false, jsonLd = null }: SeoOptions): void {
  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title ? `${title} | Georgian Kitchen AI` : 'Georgian Kitchen AI';
    document.title = fullTitle;

    const url = `${siteUrl}${window.location.pathname}`;
    const imageUrl = image ? (image.startsWith('http') ? image : `${siteUrl}${image}`) : undefined;

    upsertMeta('meta[name="description"]', { name: 'description', content: description ?? '' });
    upsertMeta('meta[name="robots"]', { name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow' });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: description ?? '' });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: url });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: fullTitle });
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description ?? '' });
    if (imageUrl) {
      upsertMeta('meta[property="og:image"]', { property: 'og:image', content: imageUrl });
      upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: imageUrl });
    }

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [title, description, image, type, noindex]);

  useEffect(() => {
    const existing = document.getElementById('gk-jsonld');
    if (existing) existing.remove();
    if (!jsonLdText) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'gk-jsonld';
    script.textContent = jsonLdText;
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [jsonLdText]);
}
