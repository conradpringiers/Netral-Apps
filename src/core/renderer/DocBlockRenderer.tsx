/**
 * Doc Block Renderer
 * Renders the structured blocks produced by the Netral Doc parser.
 */

import { DocBlock } from '@/core/parser/docParser';
import { renderMarkdown } from './markdownRenderer';

export function DocBlockRenderer({ block }: { block: DocBlock }) {
  switch (block.type) {
    case 'markdown':
      return (
        <div
          className="doc-content max-w-none"
          style={{ color: 'hsl(var(--foreground))' }}
          dangerouslySetInnerHTML={{ __html: renderMarkdown(block.content) }}
        />
      );

    case 'warn':
      return (
        <div className="my-4 flex items-start gap-3 rounded-lg border-l-4 border-amber-500 bg-amber-500/10 p-4">
          <span>⚠️</span>
          <p className="m-0" style={{ color: 'hsl(var(--foreground))' }}>{block.text}</p>
        </div>
      );

    case 'def':
      return (
        <div
          className="my-4 flex items-start gap-3 rounded-lg border-l-4 p-4"
          style={{ borderColor: 'hsl(var(--primary))', backgroundColor: 'hsl(var(--primary) / 0.1)' }}
        >
          <span>ℹ️</span>
          <p className="m-0" style={{ color: 'hsl(var(--foreground))' }}>{block.text}</p>
        </div>
      );

    case 'quote':
      return (
        <blockquote
          className="my-4 border-l-4 pl-4 italic"
          style={{ borderColor: 'hsl(var(--primary))', color: 'hsl(var(--muted-foreground))' }}
        >
          “{block.text}”
        </blockquote>
      );

    case 'badge':
      return (
        <span
          className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
        >
          {block.text}
        </span>
      );

    case 'bigtitle':
      return (
        <h2
          className="my-6 text-center text-3xl font-bold"
          style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--heading-font-family)' }}
        >
          {block.text}
        </h2>
      );

    case 'image':
      return (
        <figure className="my-6">
          <img src={block.url} alt="" className="w-full rounded-lg" />
        </figure>
      );

    case 'video':
      return <VideoEmbed url={block.url} />;

    case 'divider':
      return <Divider style={block.style} />;

    case 'progress':
      return (
        <div className="my-4">
          {block.label && (
            <div className="mb-1 text-sm font-medium" style={{ color: 'hsl(var(--foreground))' }}>{block.label}</div>
          )}
          <div className="h-2 w-full rounded-full" style={{ backgroundColor: 'hsl(var(--muted))' }}>
            <div
              className="h-2 rounded-full"
              style={{ width: `${block.value}%`, backgroundColor: 'hsl(var(--primary))' }}
            />
          </div>
        </div>
      );

    case 'column':
      return (
        <div className="my-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            className="doc-content rounded-lg p-4"
            style={{ backgroundColor: 'hsl(var(--muted))' }}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(block.left) }}
          />
          <div
            className="doc-content rounded-lg p-4"
            style={{ backgroundColor: 'hsl(var(--muted))' }}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(block.right) }}
          />
        </div>
      );

    case 'code':
      return (
        <pre
          className="my-4 overflow-x-auto rounded-lg p-4 text-sm"
          style={{ backgroundColor: 'hsl(var(--muted))', color: 'hsl(var(--foreground))' }}
        >
          {block.lang && (
            <div className="mb-2 text-xs uppercase tracking-wide" style={{ color: 'hsl(var(--muted-foreground))' }}>
              {block.lang}
            </div>
          )}
          <code>{block.content}</code>
        </pre>
      );

    case 'feature':
      return (
        <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {block.items.map((item, i) => (
            <div
              key={i}
              className="rounded-lg border p-4"
              style={{ borderColor: 'hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
            >
              <div className="mb-2 text-2xl">{item.icon}</div>
              <div className="font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{item.title}</div>
              <div className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{item.description}</div>
            </div>
          ))}
        </div>
      );

    case 'stats':
      return (
        <div className="my-4 grid grid-cols-2 gap-4 md:grid-cols-3">
          {block.items.map((item, i) => (
            <div
              key={i}
              className="rounded-lg border p-4 text-center"
              style={{ borderColor: 'hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
            >
              <div className="text-3xl font-bold" style={{ color: 'hsl(var(--primary))' }}>{item.value}</div>
              <div className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{item.label}</div>
            </div>
          ))}
        </div>
      );

    case 'list':
      return (
        <ul className="my-4 space-y-2">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span>{item.icon}</span>
              <span style={{ color: 'hsl(var(--foreground))' }}>{item.text}</span>
            </li>
          ))}
        </ul>
      );

    case 'timeline':
      return (
        <div className="my-4 space-y-4 border-l-2 pl-4" style={{ borderColor: 'hsl(var(--border))' }}>
          {block.items.map((item, i) => (
            <div key={i}>
              <div className="text-sm font-semibold" style={{ color: 'hsl(var(--primary))' }}>{item.year}</div>
              <div className="font-medium" style={{ color: 'hsl(var(--foreground))' }}>{item.title}</div>
              <div className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{item.description}</div>
            </div>
          ))}
        </div>
      );

    case 'gallery':
      return (
        <div className="my-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {block.items.map((item, i) => (
            <figure key={i} className="overflow-hidden rounded-lg">
              <img src={item.url} alt={item.caption || ''} className="h-40 w-full object-cover" />
              {item.caption && (
                <figcaption className="p-1 text-center text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  {item.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      );

    case 'element':
      return (
        <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {block.items.map((item, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-lg border"
              style={{ borderColor: 'hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
            >
              {item.image && <img src={item.image} alt={item.title} className="h-40 w-full object-cover" />}
              <div className="p-4">
                <div className="font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{item.title}</div>
                <div className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{item.description}</div>
              </div>
            </div>
          ))}
        </div>
      );

    case 'team':
      return (
        <div className="my-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {block.items.map((item, i) => (
            <div
              key={i}
              className="rounded-lg border p-4 text-center"
              style={{ borderColor: 'hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
            >
              {item.photo && (
                <img src={item.photo} alt={item.name} className="mx-auto mb-3 h-16 w-16 rounded-full object-cover" />
              )}
              <div className="font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{item.name}</div>
              <div className="text-xs" style={{ color: 'hsl(var(--primary))' }}>{item.role}</div>
              {item.bio && <div className="mt-2 text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{item.bio}</div>}
            </div>
          ))}
        </div>
      );

    case 'steps':
      return (
        <div className="my-4 space-y-4">
          {block.items.map((item, i) => (
            <div key={i} className="flex gap-4">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold"
                style={{ backgroundColor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }}
              >
                {item.number}
              </div>
              <div>
                <div className="font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{item.title}</div>
                <div className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{item.description}</div>
              </div>
            </div>
          ))}
        </div>
      );

    case 'metric':
      return (
        <div className="my-4 grid grid-cols-2 gap-4 md:grid-cols-3">
          {block.items.map((item, i) => (
            <div
              key={i}
              className="rounded-lg border p-4"
              style={{ borderColor: 'hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
            >
              <div className="text-2xl">{item.icon}</div>
              <div className="text-2xl font-bold" style={{ color: 'hsl(var(--foreground))' }}>{item.value}</div>
              <div className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>{item.label}</div>
              {item.change && <div className="text-xs font-medium" style={{ color: 'hsl(var(--success))' }}>{item.change}</div>}
            </div>
          ))}
        </div>
      );

    default:
      return null;
  }
}

function Divider({ style }: { style?: string }) {
  const isDots = style === 'dots';
  return (
    <hr
      className="my-6 border-t-2"
      style={{ borderTopStyle: isDots ? 'dotted' : 'solid', borderColor: 'hsl(var(--border))' }}
    />
  );
}

function VideoEmbed({ url }: { url: string }) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  const src = yt
    ? `https://www.youtube.com/embed/${yt[1]}`
    : vimeo
      ? `https://player.vimeo.com/video/${vimeo[1]}`
      : url;

  if (/\.(mp4|webm|ogg|mov)$/i.test(url)) {
    return <video src={url} controls className="my-4 w-full rounded-lg" />;
  }

  return (
    <div className="my-4 aspect-video overflow-hidden rounded-lg">
      <iframe src={src} title="video" className="h-full w-full" allowFullScreen />
    </div>
  );
}
