import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";

interface ModalVisibilityHook {
  visible: boolean;
  shouldRender: boolean;
}

// Custom hook for managing modal visibility
const useModalVisibility = (isOpen: boolean): ModalVisibilityHook => {
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setTimeout(() => setVisible(true), 30);
    } else {
      setVisible(false);
      setTimeout(() => setShouldRender(false), 150);
    }
  }, [isOpen]);

  return { visible, shouldRender };
};

// Custom hook for managing body overflow
const useBodyOverflow = (isOpen: boolean): void => {
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);
};

// Masonry grid using CSS columns to allow natural image aspect ratios
interface MasonryGridProps {
  children: string[];
  onSelect: (index: number) => void;
}

const MasonryGrid: React.FC<MasonryGridProps> = ({ children, onSelect }) => (
  <div
    className="1xz:px-5 1smm:px-10 1xz:mx-5 1smm:mx-10 1xlx:px-28 1xlx:mx-36"
    style={{ columnCount: 2, columnGap: "0.5rem" }}
  >
    {children.map((src, index) => (
      <img
        key={index}
        src={src}
        className="w-full h-auto mb-2 cursor-zoom-in transition duration-200 hover:brightness-90"
        onClick={() => onSelect(index)}
        style={{ breakInside: "avoid" }}
        alt={`Gallery img ${index + 1}`}
      />
    ))}
  </div>
);

// Arrow component
const ArrowLeft: React.FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    aria-hidden="true"
    role="presentation"
    focusable="false"
    className="w-4 h-4"
    style={{
      display: "block",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "4",
      overflow: "visible",
    }}
  >
    <path fill="none" d="M20 28 8.7 16.7a1 1 0 0 1 0-1.4L20 4"></path>
  </svg>
);

interface CloseButtonProps {
  onClose: () => void;
}

// Close button component
const CloseButton: React.FC<CloseButtonProps> = ({ onClose }) => (
  <button
    onClick={onClose}
    className="w-10 h-10 flex items-center justify-center cursor-pointer hover:bg-gray-100 rounded-full"
  >
    <ArrowLeft />
  </button>
);

// (Old grid removed in favor of masonry)

// Slideshow view for selected image
interface SlideshowProps {
  images: string[];
  index: number;
  onChange: (index: number) => void;
  onExit: () => void;
}

const Slideshow: React.FC<SlideshowProps> = ({ images, index, onChange, onExit }) => {
  const total = images.length;
  const canPrev = index > 0;
  const canNext = index < total - 1;

  const goPrev = (): void => {
    if (canPrev) onChange(index - 1);
  };
  const goNext = (): void => {
    if (canNext) onChange(index + 1);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onExit();
      if (e.key === "ArrowLeft" && canPrev) goPrev();
      if (e.key === "ArrowRight" && canNext) goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, total, canPrev, canNext]);

  const ChevronLeftIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
  const ChevronRightIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );

  return (
    <div className="fixed inset-0 bg-[#0b0b0c] flex flex-col z-[99999999]">
      <div className="flex items-center justify-between px-6 py-4 text-white">
        <button onClick={onExit} className="flex items-center gap-2 hover:opacity-80">
          <span className="text-xl">×</span>
          <span className="text-sm">Close</span>
        </button>
        <div className="text-sm">{index + 1} / {total}</div>
        <div className="w-16" />
      </div>
      <div className="relative flex-1 flex items-center justify-center select-none">
        {canPrev && (
          <button
            aria-label="Previous"
            onClick={goPrev}
            className="absolute left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 hover:bg-black/90 text-white flex items-center justify-center border border-white/50 transition-all duration-200"
          >
            <ChevronLeftIcon />
          </button>
        )}
        <img
          src={images[index]}
          alt={`Photo ${index + 1}`}
          className="max-h-[80vh] max-w-[90vw] object-contain"
          draggable={false}
        />
        {canNext && (
          <button
            aria-label="Next"
            onClick={goNext}
            className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 hover:bg-black/90 text-white flex items-center justify-center border border-white/50 transition-all duration-200"
          >
            <ChevronRightIcon />
          </button>
        )}
      </div>
    </div>
  );
};

interface ImageGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: string[] | undefined;
}

// Main modal component
const ImageGalleryModal: React.FC<ImageGalleryModalProps> = ({ isOpen, onClose, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { visible, shouldRender } = useModalVisibility(isOpen);
  useBodyOverflow(isOpen);

  if (!shouldRender || !children) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-white flex justify-center z-[9999999]">
      <div
        ref={ref}
        className={`bg-white ${
          visible ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0"
        } fixed top-0 transition-all duration-200 flex flex-col ease-in-out items-center justify-center w-full h-full shadow-md z-[9999999]`}
      >
        <GalleryContent onClose={onClose} images={children} />
      </div>
    </div>,
    document.body
  );
};

interface GalleryContentProps {
  onClose: () => void;
  images: string[];
}

const GalleryContent: React.FC<GalleryContentProps> = ({ onClose, images }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="w-full h-full items-start flex-col flex">
      <div className="w-full flex items-center pl-6 h-16">
        <CloseButton onClose={onClose} />
      </div>
      <div className="1smd:pl-8 pt-10 h-full pb-20 overflow-auto 1smd:pr-8 w-full">
        {activeIndex === null ? (
          <MasonryGrid onSelect={setActiveIndex}>{images}</MasonryGrid>
        ) : (
          <Slideshow
            images={images}
            index={activeIndex}
            onChange={setActiveIndex}
            onExit={() => setActiveIndex(null)}
          />
        )}
      </div>
    </div>
  );
};

export default ImageGalleryModal;