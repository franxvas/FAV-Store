import { AppWindow, BadgeCheck, BookOpen, FileText, Monitor, ShieldCheck } from 'lucide-react';

export const productCategories = [
  {
    id: 'Microsoft Office',
    label: 'Microsoft Office',
    shortLabel: 'Office',
    icon: AppWindow,
    description: 'Word, Excel, PowerPoint y productividad profesional.',
  },
  {
    id: 'Windows',
    label: 'Windows',
    shortLabel: 'Windows',
    icon: Monitor,
    description: 'Licencias para activar PCs y laptops.',
  },
  {
    id: 'Antivirus',
    label: 'Antivirus',
    shortLabel: 'Antivirus',
    icon: ShieldCheck,
    description: 'Proteccion digital para equipos y usuarios.',
  },
  {
    id: 'PDF & Diseño',
    label: 'PDF & Diseño',
    shortLabel: 'PDF',
    icon: BookOpen,
    description: 'PDF, diseno, edicion y utilidades creativas.',
  },
];

export const defaultTags = [
  'Permanente',
  'Perpetua',
  '1PC',
  '1 dispositivo',
  '5 dispositivos',
  '1 año',
  'Global',
  'Clave digital',
  'Activacion online',
  'Entrega inmediata',
];

export const defaultTrustBadges = [
  '100% Original',
  'Entrega inmediata',
  'Soporte 24/7',
];

export const localImageOptions = [
  { key: 'office2021', label: 'Office 2021 Professional Plus', url: new URL('../images/ProductoOffice2021.webp', import.meta.url).href },
  { key: 'office2024', label: 'Office 2024 Professional Plus', url: new URL('../images/office2024-pro.webp', import.meta.url).href },
  { key: 'office365', label: 'Office 365 Pro Plus', url: new URL('../images/ofi365.webp', import.meta.url).href },
  { key: 'windows11', label: 'Windows 11 Pro', url: new URL('../images/ProductoWindows11Pro.webp', import.meta.url).href },
  { key: 'eset', label: 'ESET Antivirus', url: new URL('../images/Eset.webp', import.meta.url).href },
  { key: 'bitdefender', label: 'Bitdefender', url: new URL('../images/BITDEFENDER.webp', import.meta.url).href },
  { key: 'kaspersky', label: 'Kaspersky Premium', url: new URL('../images/KasperskyPremium.webp', import.meta.url).href },
  { key: 'nitro', label: 'Nitro PDF Pro', url: new URL('../images/ProductoNitroPro14.webp', import.meta.url).href },
  { key: 'visio2024', label: 'Visio 2024 Pro', url: new URL('../images/VISIO2024PRO.webp', import.meta.url).href },
  { key: 'project2024', label: 'Project 2024', url: new URL('../images/ms-project-2024.webp', import.meta.url).href },
  { key: 'powerbi', label: 'Power BI Pro', url: new URL('../images/PowerBiPro.webp', import.meta.url).href },
  { key: 'server2025', label: 'Windows Server 2025', url: new URL('../images/server2025datancenter.webp', import.meta.url).href },
];

export function getLocalImageUrlByKey(key?: string) {
  return localImageOptions.find((image) => image.key === key)?.url || '';
}

export const trustBadgeIcons = {
  '100% Original': BadgeCheck,
  'Entrega inmediata': FileText,
  'Soporte 24/7': ShieldCheck,
};
