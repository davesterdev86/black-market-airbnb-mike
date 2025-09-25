import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { dataService } from '../../services/dataService';

// Import default fallback icons
import kitchen from '../../asset/Icons_svg/kitchen.svg';
import car from '../../asset/Icons_svg/car.svg';
import wifi from '../../asset/Icons_svg/wifi.svg';
import tv from '../../asset/Icons_svg/tv.svg';
import airConditioner from '../../asset/Icons_svg/AC.svg';
import bathroom from '../../asset/Icons_svg/bathroom.svg';
import cross from '../../asset/Icons_svg/cross.svg';

interface ModalVisibilityHook {
  visible: boolean;
  shouldRender: boolean;
}

interface AmenityItem {
  id: string;
  label: string;
  iconSrc: string;
  description?: string;
}

interface AmenityCategory {
  title: string;
  defaultAmenities: AmenityItem[];
}

interface AmenitiesConfig {
  categories: Record<string, AmenityCategory>;
  amenityMapping: Record<string, string>;
  commonAmenities: string[];
}

interface AmenityItemProps {
  iconSrc: string;
  label: string;
  description?: string | undefined;
  isAvailable?: boolean | undefined;
}

interface AmenityCategoryProps {
  title: string;
  amenities: AmenityItemProps[];
}

interface AmenitiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  amenities?: string[];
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
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);
};

const AmenityItem: React.FC<AmenityItemProps> = ({
  iconSrc,
  label,
  description,
  isAvailable = true,
}) => (
  <div className="flex items-start gap-4 py-4 border-b border-gray-200">
    <div className="relative h-6 w-6 mt-1">
      <img className="h-6 w-6" src={iconSrc} alt={`${label} icon`} />
      {!isAvailable && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-0.5 bg-black rotate-45 transform origin-center"></div>
        </div>
      )}
    </div>
    <div className="flex flex-col">
      <span
        className={`${!isAvailable ? 'line-through text-black' : 'text-[#222222]'} font-medium`}
      >
        {label}
      </span>
      {description && <span className="text-gray-600 mt-1 text-sm">{description}</span>}
    </div>
  </div>
);

const AmenityCategory: React.FC<AmenityCategoryProps> = ({ title, amenities }) => {
  if (!amenities || amenities.length === 0) return null;

  return (
    <div className="mb-8">
      <h3 className="mb-4 text-lg font-semibold text-[#222222]">{title}</h3>
      <div className="space-y-0">
        {amenities.map((amenity, index) => (
          <AmenityItem
            key={`${title}-${index}`}
            iconSrc={amenity.iconSrc}
            label={amenity.label}
            description={amenity.description}
            isAvailable={amenity.isAvailable}
          />
        ))}
      </div>
    </div>
  );
};

// Helper function to get fallback icon for unmapped amenities
const getFallbackIcon = (amenityName: string): string => {
  const fallbackMap: Record<string, string> = {
    wifi: wifi,
    kitchen: kitchen,
    parking: car,
    'air conditioning': airConditioner,
    heating: airConditioner,
    tv: tv,
    washer: bathroom,
    dryer: bathroom,
    default: kitchen,
  };

  const lower = amenityName.toLowerCase();
  for (const [key, icon] of Object.entries(fallbackMap)) {
    if (lower.includes(key)) {
      return icon;
    }
  }
  return fallbackMap.default;
};

const AmenitiesModal: React.FC<AmenitiesModalProps> = ({ isOpen, onClose, amenities = [] }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { visible, shouldRender } = useModalVisibility(isOpen);
  const [amenitiesConfig, setAmenitiesConfig] = useState<AmenitiesConfig | null>(null);
  const [organizedAmenities, setOrganizedAmenities] = useState<Record<string, AmenityItemProps[]>>(
    {},
  );
  const [notIncludedAmenities, setNotIncludedAmenities] = useState<AmenityItemProps[]>([]);
  const [loading, setLoading] = useState(true);

  useBodyOverflow(isOpen);

  // Load amenities configuration and organize data
  useEffect(() => {
    const loadAmenitiesData = async () => {
      try {
        setLoading(true);
        const config = await dataService.loadPublicJsonData<AmenitiesConfig>(
          '/data/amenities-config.json',
        );
        setAmenitiesConfig(config);

        // Organize provided amenities by category
        const organized: Record<string, AmenityItemProps[]> = {};

        amenities.forEach((amenityName) => {
          const mappedId = config.amenityMapping[amenityName.toLowerCase().trim()];
          let foundCategory = '';
          let amenityData: AmenityItem | null = null;

          // Find the amenity in categories
          for (const [categoryKey, category] of Object.entries(config.categories)) {
            const found = category.defaultAmenities.find(
              (a) => a.id === mappedId || a.label.toLowerCase() === amenityName.toLowerCase(),
            );
            if (found) {
              foundCategory = categoryKey;
              amenityData = found;
              break;
            }
          }

          // If not found in config, create a basic amenity item
          if (!amenityData) {
            amenityData = {
              id: amenityName.toLowerCase().replace(/\s+/g, '_'),
              label: amenityName,
              iconSrc: getFallbackIcon(amenityName),
              description: '',
            };
            foundCategory = 'internetAndOffice'; // Default category
          }

          if (!organized[foundCategory]) {
            organized[foundCategory] = [];
          }

          organized[foundCategory].push({
            iconSrc: amenityData.iconSrc,
            label: amenityData.label,
            description: amenityData.description || undefined,
            isAvailable: true,
          });
        });

        setOrganizedAmenities(organized);

        // Create "Not included" list
        const notIncluded = config.commonAmenities
          .filter((commonAmenityId) => {
            const commonAmenity = Object.values(config.categories)
              .flatMap((cat) => cat.defaultAmenities)
              .find((a) => a.id === commonAmenityId);
            return (
              commonAmenity &&
              !amenities.some(
                (provided) =>
                  config.amenityMapping[provided.toLowerCase().trim()] === commonAmenityId ||
                  provided.toLowerCase() === commonAmenity.label.toLowerCase(),
              )
            );
          })
          .slice(0, 6)
          .map((amenityId) => {
            const amenity = Object.values(config.categories)
              .flatMap((cat) => cat.defaultAmenities)
              .find((a) => a.id === amenityId);
            return {
              iconSrc: amenity?.iconSrc || getFallbackIcon(amenityId),
              label: amenity?.label || amenityId,
              description: amenity?.description || undefined,
              isAvailable: false,
            };
          });

        setNotIncludedAmenities(notIncluded);
      } catch (error) {
        console.error('Failed to load amenities configuration:', error);
        // Fallback: create simple list from provided amenities
        const fallbackOrganized = {
          general: amenities.map((amenity) => ({
            iconSrc: getFallbackIcon(amenity),
            label: amenity,
            isAvailable: true,
          })),
        };
        setOrganizedAmenities(fallbackOrganized);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      loadAmenitiesData();
    }
  }, [isOpen, amenities]);

  // Handle clicks outside modal
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }

    // Return empty cleanup function if not open
    return () => {};
  }, [isOpen, onClose]);

  if (!shouldRender) return null;

  if (loading) {
    return ReactDOM.createPortal(
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="fixed inset-0 bg-black bg-opacity-50" />
        <div
          ref={ref}
          className="relative bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        >
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>,
      document.body,
    );
  }

  return ReactDOM.createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="fixed inset-0 bg-black bg-opacity-50" />
      <div
        ref={ref}
        className="relative bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">What this place offers</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <img src={cross} alt="Close" className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-8">
          {amenitiesConfig &&
            Object.entries(organizedAmenities).map(([categoryKey, amenityList]) => {
              const category = amenitiesConfig.categories[categoryKey];
              if (!category || !amenityList.length) return null;

              return (
                <AmenityCategory key={categoryKey} title={category.title} amenities={amenityList} />
              );
            })}

          {/* Not included section */}
          {notIncludedAmenities.length > 0 && (
            <AmenityCategory title="Not included" amenities={notIncludedAmenities} />
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default AmenitiesModal;
