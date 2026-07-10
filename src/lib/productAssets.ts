import windows11Pro from '../images/ProductoWindows11Pro.webp';
import office365 from '../images/ofi365.webp';
import office2021 from '../images/Office2021ProPlus.webp';
import office2019 from '../images/ProductoOffice2019.webp';
import office2024 from '../images/office2024-pro.webp';
import eset from '../images/Eset.webp';
import bitdefender from '../images/BITDEFENDER.webp';
import kaspersky from '../images/KasperskyPremium.webp';
import avg from '../images/InternetSecurityAVG.webp';
import project from '../images/ProductoProject2021.webp';
import project2024 from '../images/ms-project-2024.webp';
import visio from '../images/ProductoVisio2021.webp';
import powerBi from '../images/PowerBiPro.webp';
import nitro from '../images/ProductoNitroPro14.webp';
import mac from '../images/ProductoMac2021.webp';
import server2025 from '../images/server2025datancenter.webp';
import server2022 from '../images/2022data.webp';
import { getLocalImageUrlByKey } from '../data/catalogConfig';

interface ProductLike {
  name?: string;
  nombre?: string;
  category?: string;
  categoria?: string;
  imageUrl?: string;
  imagenUrl?: string;
  localImageKey?: string;
}

const imageRules: Array<[string[], string]> = [
  [['windows 11'], windows11Pro],
  [['office 365', 'microsoft 365'], office365],
  [['office 2024'], office2024],
  [['office 2021', 'pro plus'], office2021],
  [['office 2019'], office2019],
  [['eset', 'nod32'], eset],
  [['bitdefender'], bitdefender],
  [['kaspersky'], kaspersky],
  [['avg'], avg],
  [['project 2024'], project2024],
  [['project'], project],
  [['visio'], visio],
  [['power bi'], powerBi],
  [['nitro'], nitro],
  [['mac'], mac],
  [['server 2025'], server2025],
  [['server 2022'], server2022],
];

export function getProductImage(product: ProductLike) {
  if (product.localImageKey) {
    const localImage = getLocalImageUrlByKey(product.localImageKey);
    if (localImage) return localImage;
  }
  if (product.imageUrl && isImageValue(product.imageUrl)) return product.imageUrl;
  if (product.imagenUrl && isImageValue(product.imagenUrl)) return product.imagenUrl;

  const text = `${product.name || product.nombre || ''} ${product.category || product.categoria || ''}`.toLowerCase();
  const match = imageRules.find(([keywords]) => keywords.some((keyword) => text.includes(keyword)));
  return match?.[1] || null;
}

export function getProductFallback(product: ProductLike) {
  return (product.imagenUrl || product.imageUrl || product.nombre?.charAt(0) || product.name?.charAt(0) || 'F').slice(0, 1).toUpperCase();
}

export function isImageValue(value?: string) {
  return Boolean(value && (value.includes('.webp') || value.startsWith('/src/') || value.startsWith('/assets/') || value.startsWith('data:image')));
}
