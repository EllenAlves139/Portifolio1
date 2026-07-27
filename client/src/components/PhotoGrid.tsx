import { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Photo } from '@/types';

interface PhotoGridProps {
  photos: Photo[];
  columns?: number;
}

export function PhotoGrid({ photos, columns = 3 }: PhotoGridProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Nenhuma foto disponível</p>
      </div>
    );
  }

  const handlePrevious = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! + 1) % photos.length);
  };

  return (
    <>
      {/* Grid */}
      <div
        className={`grid gap-4 w-full`}
        style={{
          gridTemplateColumns: `repeat(auto-fill, minmax(${100 / columns}%, 1fr))`,
        }}
      >
        {photos.map((photo, index) => (
          <div
            key={photo.id}
            className="relative overflow-hidden rounded-lg aspect-square cursor-pointer group"
            onClick={() => setSelectedIndex(index)}
          >
            <img
              src={photo.url}
              alt={photo.alt || `Photo ${index + 1}`}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {selectedIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          {/* Close Button */}
          <button
            onClick={() => setSelectedIndex(null)}
            className="absolute top-4 right-4 z-51 text-white hover:text-gray-300 transition-colors"
            aria-label="Close lightbox"
          >
            <X size={32} />
          </button>

          {/* Image */}
          <div className="relative w-full h-full flex items-center justify-center">
            <img
              src={photos[selectedIndex].url}
              alt={photos[selectedIndex].alt || 'Photo'}
              className="max-w-full max-h-full object-contain"
            />

            {/* Navigation */}
            <button
              onClick={handlePrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 transition-colors"
              aria-label="Previous photo"
            >
              <ChevronLeft size={48} />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-gray-300 transition-colors"
              aria-label="Next photo"
            >
              <ChevronRight size={48} />
            </button>

            {/* Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm font-medium bg-black/50 px-4 py-2 rounded-full">
              {selectedIndex + 1} / {photos.length}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
