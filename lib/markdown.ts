import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';
import { createHighlighter, type Highlighter, type BundledLanguage } from 'shiki';
import type { Element, ElementContent, Root, Text } from 'hast';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedMarkdown {
  html: string;
  toc: TocItem[];
  extractedTitle?: string;
}

const SUPPORTED_LANGS: BundledLanguage[] = [
  'bash',
  'bat',
  'c',
  'cpp',
  'dockerfile',
  'ini',
  'javascript',
  'json',
  'markdown',
  'nginx',
  'powershell',
  'python',
  'sql',
  'typescript',
  'xml',
  'yaml',
];

const LANG_ALIASES: Record<string, BundledLanguage | 'text'> = {
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  bash: 'bash',
  cmd: 'bat',
  batch: 'bat',
  dos: 'bat',
  bat: 'bat',
  ps: 'powershell',
  ps1: 'powershell',
  pwsh: 'powershell',
  powershell: 'powershell',
  'c++': 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  cpp: 'cpp',
  c: 'c',
  yml: 'yaml',
  yaml: 'yaml',
  xml: 'xml',
  html: 'xml',
  sql: 'sql',
  json: 'json',
  py: 'python',
  python: 'python',
  js: 'javascript',
  javascript: 'javascript',
  ts: 'typescript',
  typescript: 'typescript',
  md: 'markdown',
  markdown: 'markdown',
  ini: 'ini',
  conf: 'ini',
  nginx: 'nginx',
  docker: 'dockerfile',
  dockerfile: 'dockerfile',
  text: 'text',
  txt: 'text',
  plain: 'text',
  plaintext: 'text',
};

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['tokyo-night', 'github-light'],
      langs: SUPPORTED_LANGS,
    });
  }
  return highlighterPromise;
}

function extractNodeText(node: ElementContent | Element): string {
  if (node.type === 'text') return node.value;
  if ('children' in node && Array.isArray(node.children)) {
    return node.children.map((child) => extractNodeText(child)).join('');
  }
  return '';
}

function slugifyHeading(raw: string): string {
  const base = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return base || 'section';
}

function resolveLanguage(rawLang: string): { shikiLang: BundledLanguage | 'text'; displayLabel: string } {
  const normalized = rawLang.trim().toLowerCase();
  if (!normalized) {
    return { shikiLang: 'text', displayLabel: 'TEXT' };
  }
  const mapped = LANG_ALIASES[normalized];
  if (mapped) {
    return {
      shikiLang: mapped,
      displayLabel: normalized.toUpperCase(),
    };
  }
  return { shikiLang: 'text', displayLabel: normalized.toUpperCase() };
}

function createCopyButtonElement(): Element {
  return {
    type: 'element',
    tagName: 'button',
    properties: {
      type: 'button',
      className: ['code-copy-btn'],
      'data-copy-code': 'true',
      'aria-label': 'Copy code snippet',
    },
    children: [{ type: 'text', value: 'Copy' }],
  };
}

export async function renderMarkdownToArticle(markdown: string): Promise<RenderedMarkdown> {
  const highlighter = await getHighlighter();
  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();
  let extractedTitle: string | undefined;

  const rehypeEditorialEnhance = () => {
    return (tree: Root) => {
      // 1. Strip a leading H1 so the page header owns the single semantic <h1>
      const firstElementIdx = tree.children.findIndex(
        (node) => node.type === 'element'
      );
      if (firstElementIdx !== -1) {
        const firstNode = tree.children[firstElementIdx];
        if (firstNode.type === 'element' && firstNode.tagName === 'h1') {
          extractedTitle = extractNodeText(firstNode).trim();
          tree.children.splice(firstElementIdx, 1);
        }
      }

      // 2. Collect headings (h2, h3) for TOC and assign unique IDs
      visit(tree, 'element', (node: Element) => {
        if (node.tagName === 'h2' || node.tagName === 'h3') {
          const text = extractNodeText(node).trim();
          if (!text) return;
          const baseId = slugifyHeading(text);
          const count = usedIds.get(baseId) ?? 0;
          usedIds.set(baseId, count + 1);
          const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
          node.properties = { ...(node.properties || {}), id };
          toc.push({
            id,
            text,
            level: node.tagName === 'h2' ? 2 : 3,
          });
        }

        // 3. Lazy-load prose images
        if (node.tagName === 'img') {
          node.properties = {
            ...(node.properties || {}),
            loading: 'lazy',
            decoding: 'async',
          };
        }
      });

      // 4. Wrap <table> elements in <div class="table-scroll">
      visit(tree, 'element', (node: Element, index, parent) => {
        if (
          node.tagName === 'table' &&
          parent &&
          typeof index === 'number' &&
          !(
            parent.type === 'element' &&
            Array.isArray(parent.properties?.className) &&
            parent.properties.className.includes('table-scroll')
          )
        ) {
          const wrapper: Element = {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-scroll'] },
            children: [node],
          };
          parent.children[index] = wrapper;
        }
      });

      // 5. Highlight fenced <pre><code> blocks via Shiki AST + attach Copy header
      visit(tree, 'element', (node: Element, index, parent) => {
        if (node.tagName !== 'pre' || !parent || typeof index !== 'number') {
          return;
        }
        const codeNode = node.children.find(
          (c): c is Element => c.type === 'element' && c.tagName === 'code'
        );
        if (!codeNode) return;

        const classList = Array.isArray(codeNode.properties?.className)
          ? codeNode.properties.className.map(String)
          : [];
        const langClass = classList.find((cls) => cls.startsWith('language-')) ?? '';
        const rawLang = langClass.replace(/^language-/, '');
        const { shikiLang, displayLabel } = resolveLanguage(rawLang);
        const rawCode = extractNodeText(codeNode).replace(/\n$/, '');

        let preElement: Element;
        try {
          const hastRoot = highlighter.codeToHast(rawCode, {
            lang: shikiLang,
            themes: {
              dark: 'tokyo-night',
              light: 'github-light',
            },
            defaultColor: false,
          });
          const highlightedPre = hastRoot.children.find(
            (c): c is Element => c.type === 'element' && c.tagName === 'pre'
          );
          preElement = highlightedPre ?? node;
        } catch {
          const fallbackText: Text = { type: 'text', value: rawCode };
          preElement = {
            type: 'element',
            tagName: 'pre',
            properties: { className: ['shiki'] },
            children: [
              {
                type: 'element',
                tagName: 'code',
                properties: {},
                children: [fallbackText],
              },
            ],
          };
        }

        const frame: Element = {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['code-frame', 'not-prose-code'],
            'data-code-lang': displayLabel,
          },
          children: [
            {
              type: 'element',
              tagName: 'div',
              properties: { className: ['code-frame__header'] },
              children: [
                {
                  type: 'element',
                  tagName: 'span',
                  properties: { className: ['code-frame__lang'] },
                  children: [
                    {
                      type: 'element',
                      tagName: 'span',
                      properties: { className: ['code-frame__dot'], 'aria-hidden': 'true' },
                      children: [],
                    },
                    { type: 'text', value: displayLabel },
                  ],
                },
                createCopyButtonElement(),
              ],
            },
            preElement,
          ],
        };

        parent.children[index] = frame;
      });
    };
  };

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeEditorialEnhance)
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(markdown);

  return {
    html: String(file),
    toc,
    extractedTitle,
  };
}
