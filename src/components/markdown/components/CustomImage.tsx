/**
 * @file CustomImage.tsx
 * @description Renders images with optional captions, aspect ratios, and sizing.
 * Used via ```image directive in markdown content.
 *
 * Syntax:
 * ```image
 * src: https://example.com/photo.png
 * alt: Description of the image
 * caption: Optional caption below the image
 * aspect: 16/9
 * width: 320
 * ```
 */

import React from 'react';

import { parseMeta } from '../directive-parser';

interface CustomImageProps {
  content: string;
}

export const CustomImage = React.memo(function CustomImage({ content }: CustomImageProps) {
  const meta = parseMeta(content);

  const src = meta.src || '';
  const alt = meta.alt || '';
  const caption = meta.caption || '';
  const aspect = meta.aspect || 'auto'; // '16/9', '4/3', '1/1', etc.
  const width = meta.width ? `${meta.width}px` : undefined;

  if (!src) return null;

  // We can use Tailwind's arbitrary aspect ratio utility, e.g., aspect-[16/9]
  // However, dynamically generating Tailwind arbitrary classes at runtime can be tricky 
  // because the Tailwind compiler might not see them to include in the bundle.
  // Instead, we can just use inline styles for the aspect ratio.
  const style: React.CSSProperties = {
    aspectRatio: aspect !== 'auto' ? aspect : undefined,
  };

  return (
    <figure
      className=" mx-auto flex flex-col items-center"
      style={{ width: width ? width : '100%', maxWidth: '100%' }}
    >
      <div
        className="w-full rounded-lg overflow-hidden border border-cyan-800/20
          shadow-[0_0_20px_rgba(6,182,212,0.06)]
          hover:shadow-[0_0_30px_rgba(6,182,212,0.1)]
          transition-shadow duration-300"
        style={style}
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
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
});
