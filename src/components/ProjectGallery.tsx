import { useState } from "react";
import { ZoomIn, X, ChevronLeft, ChevronRight } from "lucide-react";

interface Image {
  id: string;
  url: string;
  caption?: string | null;
}

interface Props {
  images: Image[];
}

export default function ProjectGallery({ images }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  if (images.length === 0) return null;

  const active = images[activeIndex];

  function prev() {
    setActiveIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  }
  function next() {
    setActiveIndex((i) => (i === images.length - 1 ? 0 : i + 1));
  }

  return (
    <>
      {/* Main image */}
      <div className="relative overflow-hidden rounded-2xl bg-[var(--sand)]">
        <img
          src={active.url}
          alt={active.caption ?? ""}
          className="aspect-video w-full cursor-zoom-in object-cover"
          onClick={() => setZoomed(true)}
        />

        {/* Prev / Next arrows (only when multiple images) */}
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/60"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/60"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* Zoom button */}
        <button
          onClick={() => setZoomed(true)}
          className="absolute right-3 top-3 rounded-full bg-black/40 p-1.5 text-white backdrop-blur-sm transition hover:bg-black/60"
          aria-label="Zoom image"
        >
          <ZoomIn className="h-4 w-4" />
        </button>

        {/* Caption */}
        {active.caption && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 px-4 pb-3 pt-6">
            <p className="text-xs text-white/90">{active.caption}</p>
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setActiveIndex(i)}
              className={`shrink-0 overflow-hidden rounded-xl transition ${
                i === activeIndex
                  ? "ring-2 ring-[var(--lagoon-deep)] ring-offset-1"
                  : "opacity-60 hover:opacity-100"
              }`}
              aria-label={img.caption ?? `Image ${i + 1}`}
            >
              <img
                src={img.url}
                alt={img.caption ?? `Image ${i + 1}`}
                className="h-14 w-20 object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Zoom overlay */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setZoomed(false)}
        >
          <img
            src={active.url}
            alt={active.caption ?? ""}
            className="max-h-full max-w-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {/* Nav in zoom mode */}
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prev(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); next(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <button
            onClick={() => setZoomed(false)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          {active.caption && (
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/70">
              {active.caption}
            </p>
          )}
        </div>
      )}
    </>
  );
}
