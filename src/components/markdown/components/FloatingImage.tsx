/**
 * @file FloatingImage.tsx
 * @description Renders images with optional captions, float positioning, and sizing.
 * Used via ```image directive in markdown content.
 *
 * Syntax:
 * ```image
 * src: https://example.com/photo.png
 * alt: Description of the image
 * caption: Optional caption below the image
 * float: right
 * width: 320
 * ```
 */

import { parseMeta } from '../directive-parser';

interface FloatingImageProps {
  content: string;
}

export function FloatingImage({ content }: FloatingImageProps) {
  const meta = parseMeta(content);

  const src = meta.src || '';
  const alt = meta.alt || '';
  const caption = meta.caption || '';
  const float = meta.float || 'none'; // 'left' | 'right' | 'none' | 'center'
  const width = meta.width ? `${meta.width}px` : undefined;

  if (!src) return null;

  const floatClasses: Record<string, string> = {
    left: 'float-left mr-6 mb-4',
    right: 'float-right ml-6 mb-4',
    center: 'mx-auto',
    none: '',
  };

  const containerClass = floatClasses[float] || '';

  return (
    <figure
      className={`my-5 ${containerClass}`}
      style={width ? { width, maxWidth: '100%' } : undefined}
    >
      <div className="rounded-lg overflow-hidden border border-cyan-800/20
        shadow-[0_0_20px_rgba(6,182,212,0.06)]
        hover:shadow-[0_0_30px_rgba(6,182,212,0.1)]
        transition-shadow duration-300"
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-auto object-cover"
          loading="lazy"
        />
      </div>

      {caption && (
        <figcaption className="mt-2 text-[11px] text-cyan-400/40 font-exo text-center italic">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
