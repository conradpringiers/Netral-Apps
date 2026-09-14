/**
 * Document Parser
 * Parses Netral Doc syntax into structured document objects.
 *
 * Netral Doc keeps lightweight Markdown for prose (headings, bold, italic,
 * lists, links, inline code), but replaces ad-hoc Markdown/Callout syntax with
 * the same Netral directives used by Block and Deck: Warn[], Def[], quote[],
 * Feature[], Stats[], Image[], Column[], Timeline[], Gallery[], etc.
 */

import { ThemeName } from '@/core/themes/themes';

export interface DocSection {
  title: string;
  level: 1 | 2;
  blocks: DocBlock[];
  id: string; // for TOC anchors
}

export type DocBlock =
  | { type: 'markdown'; content: string }
  | { type: 'warn'; text: string }
  | { type: 'def'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'badge'; text: string }
  | { type: 'bigtitle'; text: string }
  | { type: 'image'; url: string }
  | { type: 'video'; url: string }
  | { type: 'divider'; style?: string }
  | { type: 'progress'; value: number; label?: string }
  | { type: 'column'; left: string; right: string }
  | { type: 'code'; lang: string; content: string }
  | { type: 'feature'; items: DocFeatureItem[] }
  | { type: 'stats'; items: DocStatItem[] }
  | { type: 'list'; items: DocListItem[] }
  | { type: 'timeline'; items: DocTimelineItem[] }
  | { type: 'gallery'; items: DocGalleryItem[] }
  | { type: 'element'; items: DocElementItem[] }
  | { type: 'team'; items: DocTeamItem[] }
  | { type: 'steps'; items: DocStepItem[] }
  | { type: 'metric'; items: DocMetricItem[] };

export interface DocFeatureItem { icon: string; title: string; description: string; }
export interface DocStatItem { value: string; label: string; }
export interface DocListItem { icon: string; text: string; }
export interface DocTimelineItem { year: string; title: string; description: string; }
export interface DocGalleryItem { url: string; caption: string; }
export interface DocElementItem { title: string; description: string; image: string; }
export interface DocTeamItem { name: string; role: string; photo: string; bio: string; }
export interface DocStepItem { number: string; title: string; description: string; }
export interface DocMetricItem { icon: string; value: string; label: string; change: string; }

export interface DocDocument {
  title: string;
  theme: string;
  sections: DocSection[];
}

// Directives understood by Netral Doc (same names as Block / Deck).
const DIRECTIVES = [
  'warn', 'def', 'quote', 'badge', 'bigtitle', 'image', 'video', 'divider',
  'progress', 'column', 'code', 'feature', 'stats', 'list', 'timeline',
  'gallery', 'element', 'team', 'steps', 'metric',
];

/**
 * Parse a document from Netral Doc syntax.
 */
export function parseDocDocument(input: string): DocDocument {
  const lines = input.split('\n');

  let title = 'Untitled Document';
  let theme = 'Modern';
  const sections: DocSection[] = [];
  let sectionCounter = 0;
  let currentSection: DocSection | null = null;
  let contentBuffer: string[] = [];
  let titleSet = false;

  const flushSection = () => {
    if (currentSection) {
      currentSection.blocks = parseDocContent(contentBuffer.join('\n').trim());
      sections.push(currentSection);
      contentBuffer = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Theme declaration
    const themeMatch = line.match(/^Theme\[(.+)\]$/i);
    if (themeMatch) {
      theme = themeMatch[1].trim();
      continue;
    }

    // Title (first --- line) or main section (subsequent --- lines)
    const sectionMatch = line.match(/^---\s+(.+)$/);
    if (sectionMatch) {
      if (!titleSet) {
        title = sectionMatch[1].trim();
        titleSet = true;
      } else {
        flushSection();
        currentSection = {
          title: sectionMatch[1].trim(),
          level: 1,
          blocks: [],
          id: `section-${++sectionCounter}`,
        };
        contentBuffer = [];
      }
      continue;
    }

    // Sub-section (-- Sub Section Title)
    const subSectionMatch = line.match(/^--\s+(.+)$/);
    if (subSectionMatch) {
      flushSection();
      currentSection = {
        title: subSectionMatch[1].trim(),
        level: 2,
        blocks: [],
        id: `section-${++sectionCounter}`,
      };
      contentBuffer = [];
      continue;
    }

    // Regular content
    contentBuffer.push(line);
  }

  // Flush last section
  flushSection();

  // No sections but content exists → create a default section
  if (sections.length === 0 && contentBuffer.length > 0) {
    sections.push({
      title: '',
      level: 1,
      blocks: parseDocContent(contentBuffer.join('\n').trim()),
      id: 'section-default',
    });
  }

  return { title, theme, sections };
}

interface DirectiveMatch {
  name: string;
  inner: string;
  start: number;
  end: number;
}

/**
 * Find every `Name[...]` directive in a section's raw content, matching
 * balanced brackets so nested `[...]` (e.g. inside Code[]) work correctly.
 */
function findDirectives(content: string): DirectiveMatch[] {
  const matches: DirectiveMatch[] = [];
  const names = DIRECTIVES.join('|');
  const re = new RegExp(`\\b(${names})\\[`, 'gi');

  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) {
    const name = m[1].toLowerCase();
    const openBracket = m.index + m[0].length - 1;
    let depth = 1;
    let i = openBracket + 1;
    while (i < content.length && depth > 0) {
      if (content[i] === '[') depth++;
      else if (content[i] === ']') depth--;
      i++;
    }
    if (depth !== 0) continue; // unbalanced — ignore
    matches.push({
      name,
      inner: content.slice(openBracket + 1, i - 1),
      start: m.index,
      end: i,
    });
  }

  return matches;
}

/**
 * Parse a section's raw content into structured blocks, keeping the remaining
 * text as Markdown.
 */
function parseDocContent(content: string): DocBlock[] {
  if (!content) return [];

  const blocks: DocBlock[] = [];
  const matches = findDirectives(content).sort((a, b) => a.start - b.start);

  let lastEnd = 0;
  for (const match of matches) {
    if (match.start > lastEnd) {
      const text = content.slice(lastEnd, match.start).trim();
      if (text) blocks.push({ type: 'markdown', content: text });
    }
    const block = buildBlock(match.name, match.inner);
    if (block) blocks.push(block);
    lastEnd = match.end;
  }

  if (lastEnd < content.length) {
    const text = content.slice(lastEnd).trim();
    if (text) blocks.push({ type: 'markdown', content: text });
  }

  return blocks;
}

function buildBlock(name: string, inner: string): DocBlock | null {
  const s = inner.trim();

  switch (name) {
    case 'warn': return { type: 'warn', text: s };
    case 'def': return { type: 'def', text: s };
    case 'quote': return { type: 'quote', text: s };
    case 'badge': return { type: 'badge', text: s };
    case 'bigtitle': return { type: 'bigtitle', text: s };
    case 'image': return { type: 'image', url: s };
    case 'video': return { type: 'video', url: s };
    case 'divider': return { type: 'divider', style: s };
    case 'progress': {
      const parts = s.split(';').map(p => p.trim());
      const value = parseInt(parts[0], 10) || 0;
      return { type: 'progress', value: Math.min(100, Math.max(0, value)), label: parts[1] || undefined };
    }
    case 'column': {
      const cols = splitColumns(s);
      return { type: 'column', left: cols[0] ?? '', right: cols[1] ?? '' };
    }
    case 'code': {
      const idx = s.indexOf(';');
      return {
        type: 'code',
        lang: idx >= 0 ? s.slice(0, idx).trim() : '',
        content: idx >= 0 ? s.slice(idx + 1).trim() : s,
      };
    }
    case 'feature':
      return { type: 'feature', items: parseRows(s).map(([icon, title, description]) => ({ icon, title, description })) };
    case 'stats':
      return { type: 'stats', items: parseRows(s).map(([value, label]) => ({ value, label })) };
    case 'list':
      return { type: 'list', items: parseRows(s).map(([icon, text]) => ({ icon, text })) };
    case 'timeline':
      return { type: 'timeline', items: parseRows(s).map(([year, title, description]) => ({ year, title, description })) };
    case 'gallery':
      return { type: 'gallery', items: parseRows(s).map(([url, caption]) => ({ url, caption })) };
    case 'element':
      return { type: 'element', items: parseRows(s).map(([title, description, image]) => ({ title, description, image })) };
    case 'team':
      return { type: 'team', items: parseRows(s).map(([name, role, photo, bio]) => ({ name, role, photo, bio: bio ?? '' })) };
    case 'steps':
      return { type: 'steps', items: parseRows(s).map(([number, title, description]) => ({ number, title, description })) };
    case 'metric':
      return { type: 'metric', items: parseRows(s).map(([icon, value, label, change]) => ({ icon, value, label, change: change ?? '' })) };
    default:
      return null;
  }
}

/** Parse `{a;b;c}{d;e;f}` rows into arrays of trimmed fields. */
function parseRows(content: string): string[][] {
  const rows: string[][] = [];
  const re = /\{([^}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) {
    rows.push(m[1].split(';').map(p => p.trim()));
  }
  return rows;
}

/** Split `Column[{left}{right}]` into its top-level columns (handles nesting). */
function splitColumns(content: string): string[] {
  const cols: string[] = [];
  let depth = 0;
  let current = '';
  let inCol = false;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    if (ch === '{') {
      if (depth === 0) {
        inCol = true;
        current = '';
      } else {
        current += ch;
      }
      depth++;
      continue;
    }
    if (ch === '}') {
      depth--;
      if (depth === 0 && inCol) {
        cols.push(current.trim());
        inCol = false;
        continue;
      }
      if (inCol) current += ch;
      continue;
    }
    if (inCol) current += ch;
  }

  return cols;
}

/**
 * Get default document content.
 */
export function getDefaultDocContent(): string {
  return `--- Mon Document
Theme[Modern]

--- Introduction

Bienvenue dans **Netral Doc**. Écrivez votre contenu en texte brut, puis insérez des composants avec \`Nom[...]\` (appuyez sur Tab pour l'autocomplétion).

Def[Netral Doc utilise les mêmes directives que Block et Deck : Warn[], Def[], Feature[], Stats[], Image[]…]

--- Fonctionnalités

Bigtitle[Des documents riches et propres]

Feature[
{📝;Markdown léger;Titres, **gras**, *italique* et listes restent disponibles}
{🧩;Composants;Insérez des Feature[], Stats[], Timeline[], Gallery[]…}
{🎨;Thèmes;13 thèmes professionnels, pensés pour l'impression A4}
]

Column[
{**À gauche** — du texte structuré avec des listes :
- Point un
- Point deux}
{**À droite** — du texte complémentaire avec *italique*.}
]

Warn[Pensez à exporter en PDF via le bouton Export (ou Cmd/Ctrl+P).]

--- Statistiques

Stats[
{100+;Composants}
{13;Thèmes}
{0;Configuration requise}
]

Progress[75;Progression du projet]

--- Étapes

Steps[
{1;Rédiger;Écrivez votre contenu en texte brut}
{2;Enrichir;Ajoutez des composants avec Nom[...]}
{3;Exporter;Générez un PDF prêt à imprimer}
]

--- Conclusion

quote[La simplicité est la sophistication ultime. — Léonard de Vinci]

Divider[line]

Ce document a été créé avec **Netral Doc**.
`;
}
