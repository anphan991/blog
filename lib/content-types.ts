export type ContentCollection = 'soc-lab' | 'info-sec' | 'blog';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export const COLLECTION_META: Record<
  ContentCollection,
  {
    label: string;
    shortLabel: string;
    indexHref: string;
    description: string;
    accentColor: string;
  }
> = {
  'soc-lab': {
    label: 'HOME SOC LAB // WAZUH',
    shortLabel: 'SOC_LAB',
    indexHref: '/#sec-topic',
    description:
      'Multi-layer telemetry and Cyber Kill Chain detection lab with Wazuh SIEM, Suricata IDS, ModSecurity WAF, Sysmon, and FIM.',
    accentColor: '#4ade80',
  },
  'info-sec': {
    label: 'SECURE_VAULT // INFOSEC NOTES',
    shortLabel: 'INFOSEC',
    indexHref: '/info-sec',
    description:
      'Bilingual security field notes covering Authentication & Access Control, Cryptography, Malware, and Software Security.',
    accentColor: '#3B82F6',
  },
  blog: {
    label: 'CTF TRAINING // SYSTEMS LOG',
    shortLabel: 'CTF_LOG',
    indexHref: '/blog',
    description:
      'Foundational cybersecurity study logs on OSI & TCP/IP networking, Web Architecture, and OS Internals.',
    accentColor: '#3B82F6',
  },
};

export interface PostSummary {
  slug: string;
  encodedSlug: string;
  href: string;
  collection: ContentCollection;
  collectionLabel: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  level?: string;
  readingTimeMin: number;
  orderIndex?: number;
}

export interface ArticleData extends PostSummary {
  contentHtml: string;
  toc: TocItem[];
  prev: PostSummary | null;
  next: PostSummary | null;
}

export interface SearchIndexItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  group: 'Sections' | 'Projects' | 'SOC Lab' | 'InfoSec Notes' | 'CTF Training';
  tags: string[];
  date?: string;
}

export const HOME_SECTIONS_INDEX: SearchIndexItem[] = [
  { id: 'sec-01', title: '[01] Manifesto', subtitle: 'InfoSec Student · Copy-Paste Architect & Chaos Archive', href: '/#sec-manifesto', group: 'Sections', tags: ['manifesto', 'about', 'hire me'] },
  { id: 'sec-02', title: '[02] Projects', subtitle: 'RFID Vault, e-Gov PKI, Wazuh SOC Lab & FallGuard', href: '/#sec-projects', group: 'Sections', tags: ['projects', 'rfid', 'egov', 'wazuh', 'fallguard'] },
  { id: 'sec-03', title: '[03] Activity', subtitle: 'GitHub Contributions & 53-week engineering activity heatmap', href: '/#sec-telemetry', group: 'Sections', tags: ['activity', 'github', 'contributions', 'heatmap'] },
  { id: 'sec-04', title: '[04] Realities (Archive)', subtitle: 'The Matrix & CyberCore OS nostalgic portals', href: '/#sec-realities', group: 'Sections', tags: ['themes', 'realities', 'archive'] },
  { id: 'sec-05', title: '[05] Connect', subtitle: 'TUX_MK4, KITSUNE, KURO_RONIN deck + social links', href: '/#sec-connect', group: 'Sections', tags: ['connect', 'companion', 'tux', 'kitsune', 'kuro'] },
];

export const PROJECT_SEARCH_ITEMS: SearchIndexItem[] = [
  {
    id: 'proj-rfid',
    title: 'IoT RFID Vault — Hardware Testbench',
    subtitle: '13.56MHz MIFARE 1K, ESP32 Dual-Core FreeRTOS, SPI Analyzer & FastAPI ACID Mutex',
    href: '/projects/rfid',
    group: 'Projects',
    tags: ['rfid', 'esp32', 'freertos', 'iot', 'mutex', 'pcb'],
    date: '2026-10-20',
  },
  {
    id: 'proj-egov',
    title: 'e-Gov Signature — Zero-Trust PKI Lab',
    subtitle: 'PAdES-B-LT signing, SoftHSM2 PKCS#11, 5-Zone mTLS, OCSP Kill-Switch & WORM Chain',
    href: '/projects/e-gov',
    group: 'Projects',
    tags: ['pki', 'egov', 'pades', 'softhsm2', 'worm', 'ocsp', 'crypto'],
    date: '2026-07-14',
  },
  {
    id: 'proj-fallguard',
    title: 'FallGuard — Spatial Care & Pose Engine',
    subtitle: 'YOLOv8m-Pose + BoT-SORT, HLK-LD2450 24GHz mmWave Radar & Tailscale Mesh VPN',
    href: '/projects/fallguard',
    group: 'Projects',
    tags: ['fallguard', 'yolo', 'radar', 'esp32', 'tailscale', 'embedded'],
    date: '2026-10-09',
  },
];
