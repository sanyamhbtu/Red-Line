import { DesignAsset } from './types';

// Build a Figma embed URL from any Figma share link (file / design / proto / board).
// Uses Figma's free public embed — no token, no account on the viewer side.
export function toFigmaEmbedUrl(rawUrl: string): string {
  const url = rawUrl.trim();
  return `https://www.figma.com/embed?embed_host=redline&url=${encodeURIComponent(url)}`;
}

export function isFigmaUrl(url: string): boolean {
  return /^https?:\/\/([\w-]+\.)?figma\.com\//i.test(url.trim());
}

export function makeFigmaAsset(rawUrl: string): DesignAsset {
  return {
    id: Math.random().toString(36).slice(2, 10),
    kind: 'figma',
    name: 'Figma design',
    figmaUrl: rawUrl.trim(),
    figmaEmbedUrl: toFigmaEmbedUrl(rawUrl),
  };
}
