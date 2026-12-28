import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { renderMarkdownToArticle } from '@/lib/markdown';
import {
  COLLECTION_META,
  HOME_SECTIONS_INDEX,
  PROJECT_SEARCH_ITEMS,
  type ArticleData,
  type ContentCollection,
  type PostSummary,
  type SearchIndexItem,
} from '@/lib/content-types';

export { COLLECTION_META };
export type { ArticleData, ContentCollection, PostSummary, SearchIndexItem };

function getCollectionDir(collection: ContentCollection): string {
  const root = path.join(/*turbopackIgnore: true*/ process.cwd(), 'content');
  if (collection === 'soc-lab') return path.join(root, 'soc-lab');
  if (collection === 'info-sec') return path.join(root, 'infosec');
  return path.join(root, 'ctf');
}

function estimateReadingTime(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/[#>*_`|~-]/g, ' ');
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 210));
}

function extractFirstHeadingOrFallback(content: string, slug: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  if (match && match[1]) return match[1].trim();
  return slug.replace(/[-_]+/g, ' ');
}

function extractExcerpt(content: string): string {
  const lines = content
    .split('\n')
    .map((l) => l.trim())
    .filter(
      (l) =>
        l.length > 24 &&
        !l.startsWith('#') &&
        !l.startsWith('!') &&
        !l.startsWith('```') &&
        !l.startsWith('|') &&
        !l.startsWith('---')
    );
  const first = (lines[0] || '')
    .replace(/^>\s*/, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
  return first.length > 165 ? `${first.slice(0, 162)}...` : first;
}

function safeDecodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function getCollectionSlugs(collection: ContentCollection): string[] {
  const dir = getCollectionDir(collection);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => file.replace(/\.md$/, ''));
}

export function getCollectionPosts(collection: ContentCollection): PostSummary[] {
  const dir = getCollectionDir(collection);
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));

  const posts: PostSummary[] = files.map((fileName) => {
    const slug = fileName.replace(/\.md$/, '');
    const fullPath = path.join(dir, fileName);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(raw);

    const title =
      typeof data.title === 'string' && data.title.trim()
        ? data.title.trim()
        : extractFirstHeadingOrFallback(content, slug);
    const date = typeof data.date === 'string' ? data.date.trim() : '2026-08-01';
    const description =
      typeof data.description === 'string' && data.description.trim()
        ? data.description.trim()
        : extractExcerpt(content);
    const tags = Array.isArray(data.tags)
      ? data.tags.map(String).filter(Boolean)
      : [COLLECTION_META[collection].shortLabel];
    const level = typeof data.level === 'string' ? data.level : undefined;
    const numPrefix = slug.match(/^(\d+)-/);

    const encodedSlug = encodeURIComponent(slug);

    return {
      slug,
      encodedSlug,
      href: `/${collection}/${encodedSlug}`,
      collection,
      collectionLabel: COLLECTION_META[collection].shortLabel,
      title,
      date,
      description,
      tags,
      level,
      readingTimeMin: estimateReadingTime(content),
      orderIndex: numPrefix ? parseInt(numPrefix[1], 10) : undefined,
    };
  });

  if (collection === 'soc-lab') {
    return posts.sort((a, b) => (a.orderIndex ?? 99) - (b.orderIndex ?? 99));
  }

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getPostBySlug(
  collection: ContentCollection,
  rawSlug: string
): Promise<ArticleData | null> {
  const dir = getCollectionDir(collection);
  if (!fs.existsSync(dir)) return null;

  const decoded = safeDecodeSlug(rawSlug);
  const candidates = [decoded, rawSlug];
  let matchedSlug: string | null = null;
  let fullPath = '';

  for (const candidate of candidates) {
    if (candidate.includes('..') || candidate.includes('/') || candidate.includes('\\')) {
      continue;
    }
    const checkPath = path.join(dir, `${candidate}.md`);
    if (fs.existsSync(checkPath)) {
      matchedSlug = candidate;
      fullPath = checkPath;
      break;
    }
  }

  if (!matchedSlug || !fullPath) {
    return null;
  }

  const raw = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(raw);
  const rendered = await renderMarkdownToArticle(content);

  const allPosts = getCollectionPosts(collection);
  const currentIdx = allPosts.findIndex((p) => p.slug === matchedSlug);
  const summary = allPosts[currentIdx];

  const prev = currentIdx > 0 ? allPosts[currentIdx - 1] : null;
  const next = currentIdx >= 0 && currentIdx < allPosts.length - 1 ? allPosts[currentIdx + 1] : null;

  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : rendered.extractedTitle || summary?.title || matchedSlug;

  return {
    slug: matchedSlug,
    encodedSlug: encodeURIComponent(matchedSlug),
    href: `/${collection}/${encodeURIComponent(matchedSlug)}`,
    collection,
    collectionLabel: COLLECTION_META[collection].shortLabel,
    title,
    date: summary?.date || (typeof data.date === 'string' ? data.date : '2026-08-01'),
    description: summary?.description || extractExcerpt(content),
    tags: summary?.tags || [COLLECTION_META[collection].shortLabel],
    level: summary?.level,
    readingTimeMin: summary?.readingTimeMin || estimateReadingTime(content),
    orderIndex: summary?.orderIndex,
    contentHtml: rendered.html,
    toc: rendered.toc,
    prev,
    next,
  };
}

export function getAllSearchItems(): SearchIndexItem[] {
  const socItems: SearchIndexItem[] = getCollectionPosts('soc-lab').map((p) => ({
    id: `soc-${p.slug}`,
    title: p.title,
    subtitle: p.description,
    href: p.href,
    group: 'SOC Lab',
    tags: p.tags,
    date: p.date,
  }));

  return [...PROJECT_SEARCH_ITEMS, ...socItems, ...HOME_SECTIONS_INDEX];
}
