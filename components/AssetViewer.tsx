'use client';

import { useState } from 'react';
import { DesignAsset } from '@/lib/types';

export function AssetViewer({ assets }: { assets: DesignAsset[] }) {
  const [lightbox, setLightbox] = useState<string | null>(null);

  if (!assets || assets.length === 0) return null;

  return (
    <div className="space-y-5">
      {assets.map((a) => (
        <div key={a.id}>
          <p className="label-text mb-1.5">{a.name}</p>

          {a.kind === 'image' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={a.dataUrl}
              alt={a.name}
              onClick={() => a.dataUrl && setLightbox(a.dataUrl)}
              className="w-full max-w-[640px] mx-auto rounded-sm border border-border cursor-zoom-in"
            />
          )}

          {a.kind === 'pdf' && (
            <object
              data={a.dataUrl}
              type="application/pdf"
              className="w-full h-[600px] rounded-sm border border-border bg-paper"
            >
              <div className="p-4 text-sm text-ink-muted">
                Can&apos;t preview this PDF here.{' '}
                <a href={a.dataUrl} download={a.name} className="text-rust underline">
                  Download {a.name}
                </a>
              </div>
            </object>
          )}

          {a.kind === 'figma' && (
            <div>
              <iframe
                title={a.name}
                src={a.figmaEmbedUrl}
                allowFullScreen
                className="w-full h-[520px] rounded-sm border border-border bg-paper"
              />
              {a.figmaUrl && (
                <a
                  href={a.figmaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-rust underline mt-1 inline-block"
                >
                  Open in Figma ↗
                </a>
              )}
            </div>
          )}
        </div>
      ))}

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-ink/90 flex items-center justify-center p-6 cursor-zoom-out"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox} alt="design" className="max-w-full max-h-full rounded-sm" />
        </div>
      )}
    </div>
  );
}
