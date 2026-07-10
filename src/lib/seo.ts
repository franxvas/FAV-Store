import { useEffect } from 'react';

interface SeoOptions {
  title: string;
  description: string;
}

const defaultTitle = 'FAV Tech | Licencias digitales originales en Peru';
const defaultDescription = 'Compra licencias originales de Windows, Office y antivirus con entrega digital, garantia de activacion y soporte por WhatsApp en Peru.';

function upsertMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
}

export function usePageSeo({ title, description }: SeoOptions) {
  useEffect(() => {
    document.title = title || defaultTitle;
    upsertMeta('meta[name="description"]', 'name', 'description', description || defaultDescription);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title || defaultTitle);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description || defaultDescription);
  }, [title, description]);
}
