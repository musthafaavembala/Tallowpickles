import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';

function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-lg border border-[#E4E4DE] overflow-hidden flex flex-col">
      <div className="aspect-square bg-[#EFECE6] skeleton-shimmer border-b border-[#E4E4DE]" />
      <div className="p-4 sm:p-5 space-y-3">
        <div className="h-3 w-20 rounded bg-[#EFECE6] skeleton-shimmer" />
        <div className="h-5 w-3/4 rounded bg-[#EFECE6] skeleton-shimmer" />
        <div className="h-3.5 w-full rounded bg-[#EFECE6] skeleton-shimmer" />
        <div className="flex items-center gap-3 pt-2">
          <div className="w-[52px] h-[52px] rounded-full bg-[#EFECE6] skeleton-shimmer" />
          <div className="w-[52px] h-[52px] rounded-full bg-[#EFECE6] skeleton-shimmer" />
        </div>
        <div className="pt-3 border-t border-[#E4E4DE] flex items-center justify-between gap-3">
          <div className="h-5 w-20 rounded bg-[#EFECE6] skeleton-shimmer" />
          <div className="h-10 w-24 rounded-md bg-[#EFECE6] skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export default function ProductShelf({ products = [], loading = false }) {
  const trackRef = useRef(null);
  const rafRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [products.length]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleScroll = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track || !track.children.length) return;
      const children = Array.from(track.children);
      const trackLeft = track.scrollLeft + 16;
      let closestIdx = 0;
      let minDist = Infinity;
      children.forEach((child, idx) => {
        const dist = Math.abs(child.offsetLeft - trackLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    });
  };

  const scrollToSlide = (index) => {
    const track = trackRef.current;
    if (!track || !track.children.length) return;
    const clamped = Math.max(0, Math.min(index, track.children.length - 1));
    const target = track.children[clamped];
    if (target) {
      track.scrollTo({
        left: Math.max(0, target.offsetLeft - 16),
        behavior: 'smooth',
      });
      setActiveIndex(clamped);
    }
  };

  if (loading) {
    return (
      <>
        <div className="md:hidden -mx-4 flex gap-3.5 px-4 overflow-hidden">
          {[1, 2].map((i) => (
            <div key={i} className="w-[77vw] max-w-[340px] shrink-0">
              <ProductCardSkeleton />
            </div>
          ))}
        </div>
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </>
    );
  }

  const total = products.length;
  const progressPct = total > 0 ? ((activeIndex + 1) / total) * 100 : 0;

  return (
    <>
      {/* Mobile: Smooth 20%-Peek Horizontal Carousel */}
      <div className="md:hidden">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="-mx-4 flex overflow-x-auto snap-x snap-mandatory gap-3.5 pl-4 pr-[18vw] overscroll-x-contain no-scrollbar scroll-pl-4"
        >
          {products.map((product, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={product.id}
                className={`w-[77vw] max-w-[340px] shrink-0 snap-start transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none motion-reduce:scale-100 motion-reduce:opacity-100 ${
                  isActive ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-90'
                }`}
              >
                <ProductCard product={product} />
              </div>
            );
          })}
        </div>

        {total > 1 && (
          <div className="mt-5 flex items-center justify-between gap-4">
            <span className="text-xs font-medium tabular-nums tracking-wider text-[#636159]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>

            <div className="flex-1 h-[2px] bg-[#E4E4DE] overflow-hidden rounded-full">
              <div
                className="h-full bg-[#174332] transition-[width] duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous product"
                className="w-9 h-9 rounded-full border border-[#E4E4DE] bg-white text-[#1C1B18] flex items-center justify-center disabled:opacity-35 active:scale-[0.96] transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                disabled={activeIndex >= total - 1}
                aria-label="Next product"
                className="w-9 h-9 rounded-full border border-[#E4E4DE] bg-white text-[#1C1B18] flex items-center justify-center disabled:opacity-35 active:scale-[0.96] transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop: Clean, Airy Responsive Grid */}
      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </>
  );
}
