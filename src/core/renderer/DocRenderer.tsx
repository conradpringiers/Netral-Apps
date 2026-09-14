/**
 * Document Renderer
 * Renders parsed documents with theme support and a print-friendly A4 layout.
 */

import { useMemo } from 'react';
import { parseDocDocument } from '@/core/parser/docParser';
import { DocBlockRenderer } from './DocBlockRenderer';
import { getTheme, generateThemeCSS, ThemeName } from '@/core/themes/themes';

interface DocRendererProps {
  content: string;
  className?: string;
}

export function DocRenderer({ content, className = '' }: DocRendererProps) {
  const doc = useMemo(() => {
    try {
      return parseDocDocument(content);
    } catch (e) {
      return null;
    }
  }, [content]);

  const theme = useMemo(() => {
    const themeName = (doc?.theme || 'Modern') as ThemeName;
    return getTheme(themeName);
  }, [doc?.theme]);

  const themeCSS = useMemo(() => generateThemeCSS(theme), [theme]);

  if (!doc) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <p>Commencez à écrire...</p>
      </div>
    );
  }

  const titledSections = doc.sections.filter((s) => s.title);

  return (
    <div className={`doc-render min-h-full ${className}`}>
      <style>{`
        .doc-render {
          ${themeCSS}
          background-color: hsl(var(--background));
          color: hsl(var(--foreground));
        }
      `}</style>

      {/* Document container - A4 paper style */}
      <div className="mx-auto max-w-4xl px-8 py-12 md:px-16 md:py-16">
        {/* Document title */}
        {doc.title && (
          <header className="mb-12 border-b-2 pb-6" style={{ borderColor: 'hsl(var(--primary))' }}>
            <h1
              className="text-4xl font-bold"
              style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--heading-font-family)' }}
            >
              {doc.title}
            </h1>
          </header>
        )}

        {/* Table of Contents - auto-generated if 3+ sections */}
        {titledSections.length >= 3 && (
          <nav
            className="mb-10 rounded-xl border p-5"
            style={{ borderColor: 'hsl(var(--border))', backgroundColor: 'hsl(var(--muted))' }}
          >
            <h3
              className="mb-3 text-sm font-semibold uppercase tracking-wider"
              style={{ color: 'hsl(var(--muted-foreground))' }}
            >
              Table of Contents
            </h3>
            <ul className="space-y-1.5">
              {titledSections.map((section, i) => (
                <li key={i} style={{ paddingLeft: section.level === 2 ? '1rem' : 0 }}>
                  <a
                    href={`#${section.id}`}
                    className="text-sm transition-colors hover:underline"
                    style={{ color: `hsl(${section.level === 1 ? 'var(--primary)' : 'var(--muted-foreground)'})` }}
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Sections */}
        {doc.sections.map((section, index) => (
          <section key={index} className="mb-10" id={section.id}>
            {section.title &&
              (section.level === 1 ? (
                <h2
                  className="mb-4 border-b pb-2 text-2xl font-bold"
                  style={{
                    color: 'hsl(var(--foreground))',
                    borderColor: 'hsl(var(--border))',
                    fontFamily: 'var(--heading-font-family)',
                  }}
                >
                  {section.title}
                </h2>
              ) : (
                <h3
                  className="mb-3 text-xl font-semibold"
                  style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--heading-font-family)' }}
                >
                  {section.title}
                </h3>
              ))}

            {section.blocks.map((block, i) => (
              <DocBlockRenderer key={i} block={block} />
            ))}
          </section>
        ))}
      </div>

      {/* Styles for rendered Markdown content */}
      <style>{`
        .doc-content h1, .doc-content h2, .doc-content h3, .doc-content h4 {
          color: hsl(var(--foreground));
          margin-top: 1.5em;
          margin-bottom: 0.5em;
          font-family: var(--heading-font-family);
        }
        .doc-content h1 { font-size: 2rem; font-weight: 700; }
        .doc-content h2 { font-size: 1.5rem; font-weight: 600; }
        .doc-content h3 { font-size: 1.25rem; font-weight: 600; }

        .doc-content p {
          margin-bottom: 1em;
          line-height: 1.7;
          color: hsl(var(--foreground));
        }

        .doc-content ul, .doc-content ol {
          margin-bottom: 1em;
          padding-left: 1.5em;
          color: hsl(var(--foreground));
        }
        .doc-content li { margin-bottom: 0.25em; line-height: 1.6; }

        .doc-content blockquote {
          border-left: 4px solid hsl(var(--primary));
          padding-left: 1em;
          margin: 1.5em 0;
          font-style: italic;
          color: hsl(var(--muted-foreground));
        }

        .doc-content code {
          background: hsl(var(--muted));
          padding: 0.2em 0.4em;
          border-radius: 0.25rem;
          font-size: 0.9em;
          font-family: 'JetBrains Mono', 'Fira Code', monospace;
        }

        .doc-content pre {
          background: hsl(var(--muted));
          padding: 1em;
          border-radius: 0.5rem;
          overflow-x: auto;
          margin: 1.5em 0;
        }
        .doc-content pre code { background: none; padding: 0; }

        .doc-content a { color: hsl(var(--primary)); text-decoration: underline; }
        .doc-content a:hover { opacity: 0.8; }

        .doc-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 1.5em 0;
        }
        .doc-content th, .doc-content td {
          border: 1px solid hsl(var(--border));
          padding: 0.75em 1em;
          text-align: left;
        }
        .doc-content th { background: hsl(var(--muted)); font-weight: 600; }

        .doc-content img { max-width: 100%; height: auto; border-radius: 0.5rem; margin: 1em 0; }

        .doc-content input[type="checkbox"] { margin-right: 0.5em; }

        @media print {
          .doc-content { font-size: 12pt; }
          .doc-content pre { white-space: pre-wrap; word-break: break-all; }
        }
      `}</style>
    </div>
  );
}

export default DocRenderer;
