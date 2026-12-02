import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./PhotoLightbox.css";

export type Photo = { src: string; alt: string; srcSet?: string; fullSrc?: string };

type LightboxProps = {
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

const stop = (event: React.MouseEvent) => event.stopPropagation();

type PhotoView = { zoom: number; x: number; y: number };

const clampView = (next: PhotoView, bounds: { width: number; height: number }) => {
    const limitX = (next.zoom - 1) * bounds.width / 2;
    const limitY = (next.zoom - 1) * bounds.height / 2;
    return { zoom: next.zoom, x: Math.max(-limitX, Math.min(limitX, next.x)), y: Math.max(-limitY, Math.min(limitY, next.y)) };
  };

function PhotoLightbox({ photos, index, onClose, onPrev, onNext }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ id: number; clientX: number; clientY: number; x: number; y: number } | null>(null);
  const { zoom } = view;
  const resetView = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
    setView({ zoom: 1, x: 0, y: 0 });
  }, []);
  const changeZoom = (factor: number) => {
    const frame = viewerRef.current?.querySelector<HTMLElement>("[data-zoom-photo]");
    if (!frame) return;
    const bounds = frame.getBoundingClientRect();
    setView(current => {
      const nextZoom = Math.max(1, Math.min(4, current.zoom * factor));
      return clampView({ zoom: nextZoom, x: current.x * nextZoom / current.zoom, y: current.y * nextZoom / current.zoom }, bounds);
    });
  };
  const endDrag = useCallback(() => {
    dragRef.current = null;
    setDragging(false);
  }, []);
  const photo = index === null ? null : photos[index];
  const many = photos.length > 1;

  useEffect(() => {
    resetView();
    if (index !== null) closeRef.current?.focus();
  }, [index, resetView]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || index === null) return;
    const onWheel = (event: WheelEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const frame = target.closest<HTMLElement>("[data-zoom-photo]");
      if (!frame || !viewer.contains(frame)) return;
      event.preventDefault();
      const bounds = frame.getBoundingClientRect();
      if (dragRef.current) return;
      const pointerX = event.clientX - bounds.left - bounds.width / 2;
      const pointerY = event.clientY - bounds.top - bounds.height / 2;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1);
      setView(current => {
        const nextZoom = Math.max(1, Math.min(4, current.zoom * Math.exp(-delta * 0.002)));
        const ratio = nextZoom / current.zoom;
        return clampView({ zoom: nextZoom, x: pointerX - (pointerX - current.x) * ratio, y: pointerY - (pointerY - current.y) * ratio }, bounds);
      });
    };
    viewer.addEventListener("wheel", onWheel, { passive: false });
    const onResize = () => {
      const frame = viewer.querySelector<HTMLElement>("[data-zoom-photo]");
      if (frame) setView(current => clampView(current, frame.getBoundingClientRect()));
      endDrag();
    };
    window.addEventListener("resize", onResize);
    return () => {
      viewer.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
    };
  }, [index, endDrag]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-label={photo.alt}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex flex-col bg-background/95 backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-4 px-6 md:px-10 pt-6 pb-2">
            <p className="overline pt-3">
              {many && index !== null ? `${index + 1} of ${photos.length}` : ""}
              {zoom > 1 && <span className="ml-3">{Math.round(zoom * 100)}%</span>}
            </p>
            <div className="flex items-center gap-2 ml-auto">
              <button type="button" onClick={event => { stop(event); changeZoom(1 / 1.3); }} disabled={zoom <= 1}
                aria-label="Zoom out" className="w-9 h-9 rounded-full border border-foreground/40 text-xl disabled:opacity-40">−</button>
              <button type="button" onClick={event => { stop(event); changeZoom(1.3); }} disabled={zoom >= 4}
                aria-label="Zoom in" className="w-9 h-9 rounded-full border border-foreground/40 text-xl disabled:opacity-40">+</button>
              {zoom > 1 && <button type="button" onClick={event => { stop(event); resetView(); }}
                className="w-9 h-9 rounded-full border border-foreground/40 text-xl" aria-label="Reset photo zoom" title="Reset zoom">↺</button>}
            <button
              ref={closeRef}
              type="button"
              onClick={(event) => {
                stop(event);
                onClose();
              }}
              aria-label="Close photo"
              className="w-12 h-12 shrink-0 rounded-full border border-foreground/40 text-foreground text-2xl leading-none flex items-center justify-center hover:bg-foreground/10 transition-colors"
            >
              ×
            </button>
            </div>
          </div>

          <div ref={viewerRef} className="flex-1 min-h-0 flex items-center justify-center px-14 md:px-24 pb-2">
            <AnimatePresence mode="wait">
              <motion.figure
                key={index}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3 }}
                onClick={stop}
                className="polaroid-frame inline-block min-w-0 max-w-full"
              >
                <div data-zoom-photo className="photo-pan-frame overflow-hidden"
                  data-zoomed={zoom > 1} data-dragging={dragging}
                  style={{ touchAction: zoom > 1 ? "none" : "manipulation" }}
                  onDoubleClick={resetView}
                  onPointerDown={event => {
                    if (zoom <= 1 || event.button !== 0 || !event.isPrimary) return;
                    event.preventDefault();
                    dragRef.current = { id: event.pointerId, clientX: event.clientX, clientY: event.clientY, x: view.x, y: view.y };
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setDragging(true);
                  }}
                  onPointerMove={event => {
                    const drag = dragRef.current;
                    if (!drag || drag.id !== event.pointerId) return;
                    const bounds = event.currentTarget.getBoundingClientRect();
                    setView(current => clampView({ zoom: current.zoom, x: drag.x + event.clientX - drag.clientX, y: drag.y + event.clientY - drag.clientY }, bounds));
                  }}
                  onPointerUp={event => {
                    if (dragRef.current?.id !== event.pointerId) return;
                    endDrag();
                    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
                  }}
                  onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
                <img
                  src={photo.fullSrc ?? photo.src}
                  alt={photo.alt}
                  draggable={false}
                  className="block w-auto h-auto max-w-[calc(100vw-9rem)] md:max-w-[min(1500px,calc(100vw-14rem))] object-contain"
                  style={{ maxHeight: "calc(100dvh - 210px)", transform: `translate(${view.x}px, ${view.y}px) scale(${zoom})`, transformOrigin: "50% 50%", userSelect: "none" }}
                />
                </div>
              </motion.figure>
            </AnimatePresence>
          </div>

          {many && (
            <button
              type="button"
              onClick={(event) => {
                stop(event);
                onPrev();
              }}
              aria-label="Previous photo"
              className="absolute left-3 md:left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-foreground/40 text-foreground text-2xl leading-none flex items-center justify-center hover:bg-foreground/10 transition-colors"
            >
              ‹
            </button>
          )}

          {many && (
            <button
              type="button"
              onClick={(event) => {
                stop(event);
                onNext();
              }}
              aria-label="Next photo"
              className="absolute right-3 md:right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-foreground/40 text-foreground text-2xl leading-none flex items-center justify-center hover:bg-foreground/10 transition-colors"
            >
              ›
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function usePhotoLightbox(photos: Photo[]) {
  const [index, setIndex] = useState<number | null>(null);

  const close = useCallback(() => setIndex(null), []);
  const next = useCallback(
    () => setIndex((current) => (current === null ? current : (current + 1) % photos.length)),
    [photos.length],
  );
  const prev = useCallback(
    () =>
      setIndex((current) =>
        current === null ? current : (current - 1 + photos.length) % photos.length,
      ),
    [photos.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      else if (event.key === "ArrowRight") next();
      else if (event.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [index, close, next, prev]);

  return {
    open: setIndex,
    isOpen: index !== null,
    element: (
      <PhotoLightbox photos={photos} index={index} onClose={close} onPrev={prev} onNext={next} />
    ),
  };
}
