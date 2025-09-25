import React, { useRef, useState, useEffect } from "react";
import ListingCard from "./ListingCard";

type CarouselItem = { id: string | number } & Record<string, unknown>;
function CarouselSection({ title, items }: { title: string; items: CarouselItem[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);

  const checkScrollPosition = () => {
    const node = containerRef.current;
    if (!node) return;
    
    const scrollLeft = node.scrollLeft;
    const scrollWidth = node.scrollWidth;
    const clientWidth = node.clientWidth;
    
    // If content doesn't overflow, disable both buttons
    if (scrollWidth <= clientWidth) {
      setIsAtStart(true);
      setIsAtEnd(true);
      return;
    }
    
    setIsAtStart(scrollLeft <= 1);
    setIsAtEnd(scrollLeft >= scrollWidth - clientWidth - 1);
  };

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    
    // Force initial state
    setIsAtStart(true);
    
    // Check position after DOM is ready
    const checkWithDelay = () => {
      setTimeout(() => {
        checkScrollPosition();
      }, 50);
    };
    
    checkScrollPosition();
    checkWithDelay();
    
    node.addEventListener('scroll', checkScrollPosition);
    window.addEventListener('resize', checkScrollPosition);
    
    return () => {
      node.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [items]);

  // Ensure initial state on mount
  useEffect(() => {
    setIsAtStart(true);
    setIsAtEnd(false);
  }, []);

  const scrollByAmount = (delta: number) => {
    const node = containerRef.current;
    if (!node) return;
    const gap = parseInt(getComputedStyle(node).columnGap || '12', 10);
    const leftPad = parseInt(getComputedStyle(node).paddingLeft || '16', 10);
    const rightPad = parseInt(getComputedStyle(node).paddingRight || '12', 10);
    const cardWidth = (node.clientWidth - leftPad - rightPad - gap * 5) / 6;
    const step = Math.round(cardWidth + gap);
    node.scrollBy({ left: Math.sign(delta) * step, behavior: "smooth" });
  };

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <section className="w-full mb-12">
      <div className="w-full max-w-7xl mx-auto px-6">
        {/* Section Title - EXACT same as skeleton */}
        <div className="mb-6">
          <div className="flex items-center justify-between w-full">
            <span className="text-[20px] leading-6 font-semibold text-gray-900">{title}</span>
            <div className="hidden 1sm:flex items-center gap-2">
            <button
              aria-label="Scroll left"
              className={`h-8 w-8 rounded-full border flex items-center justify-center transition-all ${
                isAtStart
                  ? 'border-gray-200 bg-gray-100 text-gray-300 cursor-not-allowed opacity-50 shadow-none'
                  : 'border-gray-300 bg-white hover:bg-gray-50 text-gray-700 cursor-pointer shadow-sm'
              }`}
              onClick={() => !isAtStart && scrollByAmount(-1)}
              disabled={isAtStart}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M15.53 4.47a.75.75 0 010 1.06L9.06 12l6.47 6.47a.75.75 0 11-1.06 1.06l-7-7a.75.75 0 010-1.06l7-7a.75.75 0 011.06 0z" clipRule="evenodd" />
              </svg>
            </button>
            <button
              aria-label="Scroll right"
              className={`h-8 w-8 rounded-full border flex items-center justify-center transition-all ${
                isAtEnd
                  ? 'border-gray-200 bg-gray-100 text-gray-300 cursor-not-allowed opacity-50 shadow-none'
                  : 'border-gray-300 bg-white hover:bg-gray-50 text-gray-700 cursor-pointer shadow-sm'
              }`}
              onClick={() => !isAtEnd && scrollByAmount(1)}
              disabled={isAtEnd}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M8.47 4.47a.75.75 0 000 1.06L14.94 12l-6.47 6.47a.75.75 0 001.06 1.06l7-7a.75.75 0 000-1.06l-7-7a.75.75 0 00-1.06 0z" clipRule="evenodd" />
              </svg>
            </button>
            </div>
          </div>
        </div>

        {/* Cards Grid - Scrollable with 6 visible cards */}
        <div
          ref={containerRef}
          className="flex overflow-x-auto overflow-y-hidden scroll-smooth scrollbar-hide gap-6"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {items.map((item) => (
            <div key={item.id} className="flex-shrink-0" style={{ scrollSnapAlign: 'start', width: 'calc((100% - 5 * 24px) / 6)' }}>
              <ListingCard item={item} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CarouselSection;


