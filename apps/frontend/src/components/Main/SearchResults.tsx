import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Heart, Star, Plus, Minus, Maximize2, Minimize2 } from 'lucide-react';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import ListingCard from './ListingCard';
import SearchResultsSkeleton from './SearchResultsSkeleton';
import MapSkeleton from './MapSkeleton';
import {
  generatePlaceholderImage,
  handleImageError,
  getSafeImageUrl,
} from '../../utils/imageUtils';
import {
  searchProperties,
  extractSearchFilters,
  formatSearchSummary,
} from '../../utils/searchUtils';
import { applyAllFilters, hasActiveFilters } from '../../utils/filterUtils';
import { setSearchResultsCount } from '../../redux/AppSlice';

import bookletIcon from '../../asset/Icons_svg/booklet.svg';

interface Property {
  id: number;
  title: string;
  location: string;
  type: string;
  beds: number;
  rating: number;
  reviews: number;
  price: number;
  image: string;
  images: string[];
  city: string;
  country: string;
  'house-title': string;
  house_rating: number;
  is_new?: boolean;
  isFavorite?: boolean;
  coordinates: [number, number];
}

export default function SearchResults() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [hoveredProperty, setHoveredProperty] = useState<number | null>(null);
  const [cardHoveredProperty, setCardHoveredProperty] = useState<number | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<number | null>(null);
  const [selectedPropertyData, setSelectedPropertyData] = useState<any | null>(null);
  const [popupPosition, setPopupPosition] = useState<{
    x: number;
    y: number;
    position: 'below' | 'above';
  } | null>(null);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const scrollGuardRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [footerInView, setFooterInView] = useState(false);
  const [isMapExpanded, setIsMapExpanded] = useState(false);

  // Get search results from properties API
  const { data: properties, isLoading } = useQuery<any[]>({
    queryKey: ['properties', 'all'],
    queryFn: async () => {
      const apiRooms = await import('../../api/apiRooms');
      const response = await apiRooms.default.getRooms({ limit: 0 }); // Get all rooms
      return response || [];
    },
  });

  // Get search filter results from Redux
  const { inputSearchIds } = useSelector((store: any) => store.app);
  const { displaySearch } = useSelector((store: any) => store.form);
  const mainFormState = useSelector((store: any) => store.form);
  const filterState = useSelector((store: any) => store.filter);

  // Filter properties based on search
  const filteredProperties = React.useMemo<any[]>(() => {
    if (!properties) return [];

    let filtered = properties;

    // Extract search filters from Redux state
    const searchFilters = extractSearchFilters(mainFormState);

    // Check if we have any meaningful search criteria
    const hasSearchCriteria =
      searchFilters.location ||
      (searchFilters.startDate && searchFilters.endDate) ||
      (searchFilters.adults && searchFilters.adults > 0) ||
      (searchFilters.children && searchFilters.children > 0) ||
      (searchFilters.infants && searchFilters.infants > 0) ||
      (searchFilters.pets && searchFilters.pets > 0);

    console.log('Search filters:', searchFilters);
    console.log('Has search criteria:', hasSearchCriteria);

    if (!hasSearchCriteria) {
      // Default to US properties only when no search criteria
      console.log('Showing US default properties. Available countries:', [
        ...new Set(properties.map((p: any) => p.country)),
      ]);
      filtered = properties.filter(
        (property: any) =>
          property.country &&
          (property.country.toLowerCase() === 'united states' ||
            property.country.toLowerCase().includes('united states') ||
            property.country.toLowerCase() === 'usa' ||
            property.country.toLowerCase() === 'us'),
      );
      console.log('US filtered results:', filtered.length, 'out of', properties.length);
    } else {
      // Apply comprehensive search filtering
      console.log('Applying comprehensive search filtering');
      filtered = searchProperties(properties, searchFilters);
      console.log('Search results:', filtered.length, 'out of', properties.length);
    }

    // Properties are already in the correct format from the API
    // Map to our component's expected format
    const transformedProperties = filtered.map((property: any) => ({
      id: property.id,
      title: property.title || 'Untitled',
      'house-title': property.title || 'Untitled',
      location: `${property.city}, ${property.country}`,
      city: property.city,
      country: property.country,
      type: `${property.bedrooms || 1} bed${(property.bedrooms || 1) > 1 ? 's' : ''}`,
      beds: property.beds || property.bedrooms || 1,
      rating: property.average_rating || 4.5,
      house_rating: property.average_rating || 4.5,
      reviews: property.rating_count || Math.floor(Math.random() * 50) + 5,
      price: property.base_price || 100,
      image: property.images?.[0] || '/placeholder.svg',
      images: property.images || ['/placeholder.svg'],
      is_new: property.is_new || false,
      isFavorite: false, // This would come from user favorites
      coordinates:
        property.latitude && property.longitude
          ? [property.latitude, property.longitude]
          : [39.8283, -98.5795], // Center of US as fallback

      // Add additional fields for filtering
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      propertyType: property.property_type,
      roomType: property.room_type,
      amenities: property.amenities || [],
      bookingOptions: property.booking_options || {},
      guestCapacity: property.max_guests,
      availability: property.availability || {},
      host: property.host,
      isGuestFavorite: property.is_guest_favorite,
      accessibilityFeatures: property.accessibility_features || [],
      // Individual amenity flags for easier filtering
      wifi: property.amenities?.includes('Wifi') || false,
      kitchen: property.amenities?.includes('Kitchen') || false,
      ac: property.amenities?.includes('Air conditioning') || false,
      washer: property.amenities?.includes('Washer') || false,
      pool: property.amenities?.includes('Pool') || false,
      gym: property.amenities?.includes('Gym') || false,
      parking: property.amenities?.includes('Parking') || false,
      tv: property.amenities?.includes('TV') || false,
      instantBook: property.is_instant_bookable || false,
      selfCheckin: property.self_checkin || false,
      allowsPets: property.allows_pets || false,
    }));

    // Step 3: Apply comprehensive filters if any are active
    const hasFiltersActive = hasActiveFilters(filterState);
    console.log('Has filters active:', hasFiltersActive);
    console.log('Filter state:', filterState);

    if (hasFiltersActive) {
      const finalFiltered = applyAllFilters(transformedProperties as any, filterState) as any[];
      console.log(
        'Final filtered results:',
        finalFiltered.length,
        'out of',
        transformedProperties.length,
      );
      return finalFiltered;
    }

    return transformedProperties;
  }, [properties, inputSearchIds, displaySearch, mainFormState, filterState]);

  // Pagination (6 cards per page)
  const PAGE_SIZE = 12; // 4 rows x 3 columns
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / PAGE_SIZE));
  const pagedProperties = React.useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProperties.slice(start, start + PAGE_SIZE);
  }, [filteredProperties, currentPage]);

  useEffect(() => {
    // Reset to first page when search results change
    setCurrentPage(1);
  }, [displaySearch, inputSearchIds]);

  // Control skeleton display timing (2-3 seconds)
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSkeleton(false);
      // Update search results count after skeleton finishes loading
      dispatch(setSearchResultsCount(filteredProperties.length));
    }, 2500); // Show skeleton for 2.5 seconds

    return () => clearTimeout(timer);
  }, [dispatch, filteredProperties.length]);

  // Reset skeleton when search changes
  useEffect(() => {
    setShowSkeleton(true);
    const timer = setTimeout(() => {
      setShowSkeleton(false);
      // Update search results count after skeleton finishes loading
      dispatch(setSearchResultsCount(filteredProperties.length));
    }, 2500);

    return () => clearTimeout(timer);
  }, [displaySearch, inputSearchIds, dispatch, filteredProperties.length]);

  // Calculate map center based on properties or search location
  const getMapCenter = React.useMemo(() => {
    // Only default to US center for generic searches
    const shouldShowUSDefault =
      !displaySearch ||
      (displaySearch &&
        (displaySearch.toLowerCase().includes('nearby') ||
          displaySearch.toLowerCase().includes('anywhere') ||
          displaySearch.toLowerCase() === 'all' ||
          displaySearch.trim() === ''));

    // For specific location searches, always center on the properties found
    if (!shouldShowUSDefault && filteredProperties.length > 0) {
      const lats = filteredProperties.map((p) => p.coordinates[0]);
      const lngs = filteredProperties.map((p) => p.coordinates[1]);

      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);

      const centerLat = (minLat + maxLat) / 2;
      const centerLng = (minLng + maxLng) / 2;

      // Calculate zoom level based on bounds
      const latDiff = maxLat - minLat;
      const lngDiff = maxLng - minLng;
      const maxDiff = Math.max(latDiff, lngDiff);

      let zoom = 10; // Balanced city view
      if (maxDiff > 2) zoom = 7;
      else if (maxDiff > 1) zoom = 8;
      else if (maxDiff > 0.5) zoom = 9;
      else if (maxDiff > 0.2) zoom = 10;
      else if (maxDiff > 0.1) zoom = 11;
      else zoom = 12;

      return { center: [centerLat, centerLng] as [number, number], zoom };
    }

    // For generic searches or when no specific search, show US overview
    if (shouldShowUSDefault && filteredProperties.length > 0) {
      const lats = filteredProperties.map((p) => p.coordinates[0]);
      const lngs = filteredProperties.map((p) => p.coordinates[1]);

      const centerLat = lats.reduce((a, b) => a + b, 0) / lats.length;
      const centerLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;

      return { center: [centerLat, centerLng] as [number, number], zoom: 5 };
    }

    // Fallback to US center when no properties or no search
    return { center: [39.8283, -98.5795] as [number, number], zoom: 4 };
  }, [filteredProperties, displaySearch]);

  // Initialize map when skeleton disappears
  useEffect(() => {
    if (
      !showSkeleton &&
      typeof window !== 'undefined' &&
      mapRef.current &&
      !mapInstanceRef.current
    ) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        import('leaflet').then((L) => {
          if (!mapRef.current || mapInstanceRef.current) return;

          // Start with proper center based on search
          const { center, zoom } = getMapCenter;
          const map = L.map(mapRef.current, { zoomControl: false }).setView(center, zoom);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
          }).addTo(map);

          mapInstanceRef.current = map;

          // Add click handler to map to close popup when clicking elsewhere
          map.on('click', () => {
            setSelectedProperty(null);
            setSelectedPropertyData(null);
            setPopupPosition(null);
          });

          const createCustomIcon = (price: number, isHovered = false, isSelected = false) => {
            const className = isSelected
              ? 'selected-marker'
              : isHovered
              ? 'hovered-marker'
              : 'price-marker';
            return L.divIcon({
              html: `<div class="${className}" style="pointer-events: auto; cursor: pointer;">$${price}</div>`,
              className: 'custom-div-icon',
              iconSize: [60, 30],
              iconAnchor: [30, 15],
            });
          };

          filteredProperties.forEach((property) => {
            const marker = L.marker(property.coordinates, {
              icon: createCustomIcon(property.price),
            }).addTo(map);

            markersRef.current.push({ id: property.id, marker, property });

            // Simple click handler - no hover interference
            marker.on('click', function (e) {
              console.log('Clicked property:', property.id);
              setSelectedProperty(property.id);
              setSelectedPropertyData(property);

              // Calculate popup position relative to marker
              const map = mapInstanceRef.current;
              if (map && mapRef.current) {
                const markerLatLng = marker.getLatLng();
                const markerPoint = map.latLngToContainerPoint(markerLatLng);
                const mapRect = mapRef.current.getBoundingClientRect();

                // Popup dimensions
                const popupWidth = 326;
                const popupHeight = 300;
                const margin = 16; // Space from marker

                // Calculate if there's space below the marker
                const spaceBelow = mapRect.height - markerPoint.y;
                const spaceAbove = markerPoint.y;

                let x = markerPoint.x - popupWidth / 2; // Center horizontally on marker
                let y = markerPoint.y;
                let position: 'below' | 'above' = 'below';

                // Check if popup fits below
                if (spaceBelow >= popupHeight + margin) {
                  y = markerPoint.y + 24; // Below marker with more space
                  position = 'below';
                } else if (spaceAbove >= popupHeight + margin) {
                  y = markerPoint.y - popupHeight - 24; // Above marker with more space
                  position = 'above';
                } else {
                  // Default to below if neither fits perfectly
                  y = markerPoint.y + 24;
                  position = 'below';
                }

                // Keep popup within map bounds horizontally
                if (x < margin) {
                  x = margin;
                } else if (x + popupWidth > mapRect.width - margin) {
                  x = mapRect.width - popupWidth - margin;
                }

                // Keep popup within map bounds vertically
                if (y < margin) {
                  y = margin;
                } else if (y + popupHeight > mapRect.height - margin) {
                  y = mapRect.height - popupHeight - margin;
                }

                setPopupPosition({ x, y, position });
              }
            });

            // Add hover effects separately
            marker.on('mouseover', function () {
              if (selectedProperty !== property.id) {
                setHoveredProperty(property.id);
              }
            });

            marker.on('mouseout', function () {
              setHoveredProperty(null);
            });
          });

          const styleId = 'map-marker-style';
          if (!document.getElementById(styleId)) {
            const style = document.createElement('style');
            style.id = styleId;
            style.textContent = `
              .custom-div-icon {
                background: transparent !important;
                border: none !important;
                pointer-events: auto !important;
              }
              .leaflet-marker-icon {
                pointer-events: auto !important;
              }
            `;
            document.head.appendChild(style);
          }
        });
      }, 100);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersRef.current = [];
      }
    };
  }, [showSkeleton, filteredProperties]);

  // Separate effect to update map center when properties change
  useEffect(() => {
    if (mapInstanceRef.current && filteredProperties.length > 0) {
      const { center, zoom } = getMapCenter;
      mapInstanceRef.current.setView(center, zoom);
    } else if (mapInstanceRef.current && filteredProperties.length === 0) {
      // Always center on US when no properties
      mapInstanceRef.current.setView([39.8283, -98.5795], 4);
    }
  }, [filteredProperties, getMapCenter]);

  // When expanding/collapsing the map, ensure Leaflet recalculates size
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    // Give CSS a moment to apply layout change before invalidating size
    const t = setTimeout(() => {
      try {
        mapInstanceRef.current.invalidateSize();
      } catch {}
    }, 250);
    return () => clearTimeout(t);
  }, [isMapExpanded]);

  // When selection changes, update marker styles accordingly
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (typeof window === 'undefined') return;
    import('leaflet').then((L) => {
      const createCustomIcon = (price: number, isSelected: boolean) =>
        L.divIcon({
          html: `<div class="${isSelected ? 'selected-marker' : 'price-marker'}">$${price}</div>`,
          className: 'custom-div-icon',
          iconSize: [60, 30],
          iconAnchor: [30, 15],
        });
      markersRef.current.forEach(({ id, marker, property }) => {
        const isSel = selectedProperty === id;
        marker.setIcon(createCustomIcon(property.price, isSel));
      });
    });
  }, [selectedProperty]);

  // Handle hover effects for map markers
  useEffect(() => {
    if (typeof window === 'undefined') return;
    import('leaflet').then((L) => {
      const createCustomIcon = (
        price: number,
        isMapHovered: boolean,
        isCardHovered: boolean,
        isSelected: boolean,
      ) => {
        // For card hover: combine black color with hover effects (scale + z-index)
        let className = 'price-marker';
        if (isSelected) {
          className = 'selected-marker';
        } else if (isCardHovered) {
          className = 'selected-marker hovered-marker'; // Black + hover effects
        } else if (isMapHovered) {
          className = 'hovered-marker'; // Just hover effects
        }

        return L.divIcon({
          html: `<div class="${className}">$${price}</div>`,
          className: 'custom-div-icon',
          iconSize: [60, 30],
          iconAnchor: [30, 15],
        });
      };

      markersRef.current.forEach(({ id, marker, property }) => {
        const isMapHovered = id === hoveredProperty;
        const isCardHovered = id === cardHoveredProperty;
        const isSelected = selectedProperty === id;

        // Set higher z-index for card hovered markers
        if ((marker as any).setZIndexOffset) {
          if (isCardHovered) {
            (marker as any).setZIndexOffset(3000); // Highest for card hover
          } else if (isSelected) {
            (marker as any).setZIndexOffset(2000); // High for selected
          } else if (isMapHovered) {
            (marker as any).setZIndexOffset(1500); // Medium for map hover
          } else {
            (marker as any).setZIndexOffset(1000); // Normal
          }
        }

        marker.setIcon(createCustomIcon(property.price, isMapHovered, isCardHovered, isSelected));
      });
    });
  }, [hoveredProperty, cardHoveredProperty, selectedProperty]);

  // Keep selected data in sync when property list changes (e.g., new search)
  useEffect(() => {
    if (!selectedProperty) {
      setSelectedPropertyData(null);
      setPopupPosition(null);
      return;
    }
    const updated = (properties as any[]).find((p) => p.id === selectedProperty) || null;
    setSelectedPropertyData(updated);
  }, [properties, selectedProperty]);

  const handlePropertyHover = (propertyId: number | null) => {
    setHoveredProperty(propertyId);

    if (propertyId && markersRef.current.length > 0) {
      const markerData = markersRef.current.find((m) => m.id === propertyId);
      if (markerData && typeof window !== 'undefined') {
        import('leaflet').then((L) => {
          const createCustomIcon = (price: number, isHovered: boolean, isSelected: boolean) =>
            L.divIcon({
              html: `<div class="${
                isSelected ? 'selected-marker' : isHovered ? 'hovered-marker' : 'price-marker'
              }">$${price}</div>`,
              className: 'custom-div-icon',
              iconSize: [60, 30],
              iconAnchor: [30, 15],
            });

          markersRef.current.forEach(({ id, marker, property }) => {
            const isHovered = id === propertyId;
            const isSelected = selectedProperty === id;
            marker.setIcon(createCustomIcon(property.price, isHovered, isSelected));
          });
        });
      }
    } else if (!propertyId && markersRef.current.length > 0) {
      if (typeof window !== 'undefined') {
        import('leaflet').then((L) => {
          const createCustomIcon = (price: number, isSelected: boolean) =>
            L.divIcon({
              html: `<div class="${
                isSelected ? 'selected-marker' : 'price-marker'
              }">$${price}</div>`,
              className: 'custom-div-icon',
              iconSize: [60, 30],
              iconAnchor: [30, 15],
            });

          markersRef.current.forEach(({ marker, property, id }) => {
            const isSelected = selectedProperty === id;
            marker.setIcon(createCustomIcon(property.price, isSelected));
          });
        });
      }
    }
  };

  // Scroll guard: while the list can still scroll, consume wheel events
  // so only the list scrolls. Once at ends, allow page to scroll (map + footer move).
  useEffect(() => {
    const container = scrollGuardRef.current;
    const list = listRef.current;
    if (!container || !list) return;

    const onWheel = (e: WheelEvent) => {
      if (!list.contains(e.target as Node)) return;
      const deltaY = e.deltaY;
      const atTop = list.scrollTop <= 0;
      const atBottom = Math.ceil(list.scrollTop + list.clientHeight) >= list.scrollHeight;
      const scrollingDown = deltaY > 0;
      const scrollingUp = deltaY < 0;
      // If footer is visible, do not intercept upward scrolls so page can move up past footer first
      const shouldConsume =
        (scrollingDown && !atBottom) || (scrollingUp && !atTop && !footerInView);
      if (shouldConsume) {
        list.scrollTop += deltaY;
        e.preventDefault();
      }
    };

    // Only enable scroll guard when content actually overflows
    const enableGuard = () => list.scrollHeight > list.clientHeight;
    if (enableGuard()) {
      container.addEventListener('wheel', onWheel, { passive: false });
    }
    return () => container.removeEventListener('wheel', onWheel as any);
  }, [pagedProperties.length, footerInView]);

  // Observe footer visibility to relax the scroll guard when footer is on screen
  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setFooterInView(!!entry?.isIntersecting);
      },
      { root: null, threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Header headerRef={headerRef} showSkeleton={showSkeleton} />

      {/* Image probe removed */}

      <div ref={scrollGuardRef} className="flex items-start bg-white min-h-[calc(100vh-140px)]">
        {/* Left Sidebar - Property List */}
        <div
          ref={listRef}
          className={`${
            isMapExpanded ? 'hidden' : 'w-1/2'
          } bg-white overflow-x-hidden flex justify-center relative z-10 min-h-[calc(100vh-140px)] ${
            showSkeleton || filteredProperties.length > PAGE_SIZE
              ? 'overflow-y-auto h-[calc(100vh-140px)]'
              : ''
          }`}
        >
          {showSkeleton || isLoading ? (
            <SearchResultsSkeleton />
          ) : (
            <div className="w-full max-w-[1200px] p-4">
              <div className="flex items-center justify-between mb-6">
                <span
                  style={{
                    fontFamily:
                      '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                    fontSize: '14px',
                    lineHeight: '18px',
                    fontWeight: 500,
                    letterSpacing: 'normal',
                    color: '#222222',
                  }}
                >
                  {formatSearchSummary(
                    extractSearchFilters(mainFormState),
                    filteredProperties.length,
                  )}
                </span>
                <div className="flex items-center space-x-2">
                  <img src={bookletIcon} className="w-6 h-6" alt="Fees" />
                  <span
                    style={{
                      fontFamily:
                        '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                      fontSize: '14px',
                      lineHeight: '18px',
                      fontWeight: 500,
                      letterSpacing: 'normal',
                      color: '#222222',
                    }}
                  >
                    Prices include all fees
                  </span>
                </div>
              </div>

              {filteredProperties.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-gray-500">No properties found matching your search.</div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    {pagedProperties.map((property) => (
                      <div
                        key={property.id}
                        className="cursor-pointer group"
                        onMouseEnter={() => setCardHoveredProperty(property.id)}
                        onMouseLeave={() => setCardHoveredProperty(null)}
                        onClick={() => window.open(`/house/${property.id}`, '_blank')}
                      >
                        <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-gray-100 mb-1.5">
                          {property.is_new && (
                            <span className="absolute left-3 top-3 bg-white text-gray-900 text-xs font-medium px-2 py-1 rounded-lg shadow-sm">
                              New
                            </span>
                          )}
                          {property.house_rating >= 4.9 && (
                            <span className="absolute left-3 top-3 bg-white text-gray-900 text-xs font-medium px-3 py-1.5 rounded-full shadow-sm border border-gray-200">
                              🏆 Guest favorite
                            </span>
                          )}
                          <button className="absolute right-3 top-3 w-7 h-7 flex items-center justify-center bg-transparent border-none hover:scale-110 transition-transform pointer-events-auto">
                            <Heart
                              className={`h-4 w-4 ${
                                property.isFavorite ? 'fill-red-500 text-red-500' : 'text-white'
                              }`}
                            />
                          </button>
                          {property.images && property.images.length > 0 && property.images[0] ? (
                            <img
                              src={getSafeImageUrl(property.images[0]) || property.images[0]}
                              alt={property.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                const firstLetter =
                                  property.title?.charAt(0)?.toUpperCase() ||
                                  property['house-title']?.charAt(0)?.toUpperCase() ||
                                  'H';
                                handleImageError(e.currentTarget, firstLetter);
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                              No image available
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 pr-2">
                              <h3
                                className="line-clamp-1"
                                style={{
                                  fontFamily:
                                    '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                                  fontSize: '15px',
                                  lineHeight: '19px',
                                  fontWeight: 500,
                                  letterSpacing: 'normal',
                                  color: '#222222',
                                }}
                              >
                                {property.title}
                              </h3>
                              <p
                                className="mt-0.5"
                                style={{
                                  fontFamily:
                                    '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                                  fontSize: '15px',
                                  lineHeight: '19px',
                                  fontWeight: 400,
                                  letterSpacing: 'normal',
                                  color: '#6A6A6A',
                                }}
                              >
                                {property.location}
                              </p>
                              <p
                                style={{
                                  fontFamily:
                                    '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                                  fontSize: '15px',
                                  lineHeight: '19px',
                                  fontWeight: 400,
                                  letterSpacing: 'normal',
                                  color: '#6A6A6A',
                                }}
                              >
                                {property.type}
                              </p>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Star className="h-3 w-3 fill-current text-gray-700" />
                              <span
                                style={{
                                  fontFamily:
                                    '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                                  fontSize: '15px',
                                  lineHeight: '19px',
                                  fontWeight: 400,
                                  letterSpacing: 'normal',
                                  color: '#6A6A6A',
                                }}
                              >
                                {property.rating.toFixed(1)} ({property.reviews})
                              </span>
                            </div>
                          </div>
                          <div className="mt-1">
                            <span
                              style={{
                                fontFamily:
                                  '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                                fontSize: '15px',
                                lineHeight: '19px',
                                fontWeight: 600,
                                letterSpacing: 'normal',
                                color: '#222222',
                                textDecoration: 'underline',
                              }}
                            >
                              ${property.price}
                            </span>
                            <span
                              className="ml-1"
                              style={{
                                fontFamily:
                                  '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                                fontSize: '15px',
                                lineHeight: '19px',
                                fontWeight: 400,
                                letterSpacing: 'normal',
                                color: '#6A6A6A',
                              }}
                            >
                              night
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-4 mt-6">
                      <button
                        className={`h-9 w-9 flex items-center justify-center rounded-full border ${
                          currentPage === 1
                            ? 'text-gray-400 border-gray-200'
                            : 'text-gray-900 border-gray-300 hover:bg-gray-50'
                        }`}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        aria-label="Previous page"
                      >
                        ‹
                      </button>
                      {/* Page numbers (simple window) */}
                      {Array.from({ length: totalPages })
                        .slice(0, totalPages)
                        .map((_, i) => i + 1)
                        .filter((n) => {
                          // show first, last, current, and neighbors
                          return n === 1 || n === totalPages || Math.abs(n - currentPage) <= 1;
                        })
                        .map((n, idx, arr) => (
                          <React.Fragment key={n}>
                            {idx > 0 && arr[idx - 1] !== n - 1 && (
                              <span className="px-1 text-gray-400">…</span>
                            )}
                            <button
                              className={`min-w-9 h-9 px-3 flex items-center justify-center rounded-full border ${
                                n === currentPage
                                  ? 'bg-gray-900 text-white border-gray-900'
                                  : 'text-gray-900 border-gray-300 hover:bg-gray-50'
                              }`}
                              onClick={() => setCurrentPage(n)}
                            >
                              {n}
                            </button>
                          </React.Fragment>
                        ))}
                      <button
                        className={`h-9 w-9 flex items-center justify-center rounded-full border ${
                          currentPage === totalPages
                            ? 'text-gray-400 border-gray-200'
                            : 'text-gray-900 border-gray-300 hover:bg-gray-50'
                        }`}
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        aria-label="Next page"
                      >
                        ›
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Right Side - Interactive Map (sticky) */}
        <div
          className={`${
            isMapExpanded ? 'w-full pl-6 pr-6' : 'w-1/2 pl-6 pr-6'
          } py-6 bg-white sticky top-20 z-0`}
        >
          {showSkeleton ? (
            <MapSkeleton />
          ) : (
            <div className="relative bg-gray-100 rounded-xl overflow-hidden h-[calc(100vh-140px)]">
              <div ref={mapRef} className="w-full h-full" style={{ minHeight: '600px' }} />

              {/* Selected property overlay card */}
              {selectedPropertyData && popupPosition && (
                <div
                  className="absolute bg-white rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.25)] overflow-hidden z-[1100] transition-all duration-200 ease-out"
                  style={{
                    width: '326px',
                    height: '300px',
                    left: `${popupPosition.x}px`,
                    top: `${popupPosition.y}px`,
                    transformOrigin:
                      popupPosition.position === 'above' ? 'bottom center' : 'top center',
                  }}
                >
                  <div
                    className="cursor-pointer h-full flex flex-col"
                    onClick={() => window.open(`/house/${selectedPropertyData.id}`, '_blank')}
                  >
                    <div className="relative" style={{ width: '326px', height: '211px' }}>
                      {selectedPropertyData.images?.[0] ? (
                        <img
                          src={
                            getSafeImageUrl(selectedPropertyData.images[0]) ||
                            selectedPropertyData.images[0]
                          }
                          alt={selectedPropertyData.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const firstLetter =
                              selectedPropertyData.title?.charAt(0)?.toUpperCase() ||
                              selectedPropertyData['house-title']?.charAt(0)?.toUpperCase() ||
                              'H';
                            handleImageError(e.currentTarget as any, firstLetter);
                          }}
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{
                            backgroundImage: `url(${generatePlaceholderImage(
                              selectedPropertyData.title?.charAt(0)?.toUpperCase() ||
                                selectedPropertyData['house-title']?.charAt(0)?.toUpperCase() ||
                                'H',
                            )})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }}
                        />
                      )}
                    </div>
                    <div className="px-4 py-3 flex-1" style={{ height: '88px' }}>
                      <div className="flex items-center justify-between mb-1">
                        <h3
                          className="truncate pr-4 flex-1"
                          style={{
                            fontFamily:
                              '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                            fontSize: '15px',
                            lineHeight: '19px',
                            fontWeight: 500,
                            letterSpacing: 'normal',
                            color: '#222222',
                          }}
                        >
                          {selectedPropertyData.title}
                        </h3>
                        <div className="flex items-center gap-1">
                          <span style={{ color: '#222222' }}>★</span>
                          <span
                            style={{
                              fontFamily:
                                '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                              fontSize: '15px',
                              lineHeight: '19px',
                              fontWeight: 400,
                              letterSpacing: 'normal',
                              color: '#6A6A6A',
                            }}
                          >
                            {selectedPropertyData.rating.toFixed(1)} ({selectedPropertyData.reviews}
                            )
                          </span>
                        </div>
                      </div>
                      <div
                        className="truncate mb-1"
                        style={{
                          fontFamily:
                            '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                          fontSize: '15px',
                          lineHeight: '19px',
                          fontWeight: 400,
                          letterSpacing: 'normal',
                          color: '#6A6A6A',
                        }}
                      >
                        {selectedPropertyData.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <span
                          style={{
                            fontFamily:
                              '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                            fontSize: '15px',
                            lineHeight: '19px',
                            fontWeight: 600,
                            letterSpacing: 'normal',
                            color: '#222222',
                          }}
                        >
                          ${selectedPropertyData.price} AUD
                        </span>
                        <span
                          style={{
                            fontFamily:
                              '"Airbnb Cereal VF", Circular, -apple-system, "system-ui", Roboto, "Helvetica Neue", sans-serif',
                            fontSize: '15px',
                            lineHeight: '19px',
                            fontWeight: 400,
                            letterSpacing: 'normal',
                            color: '#6A6A6A',
                          }}
                        >
                          for 5 nights
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    className="absolute top-3 right-3 h-6 w-6 flex items-center justify-center rounded-full bg-white/90 hover:bg-white shadow-md z-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedProperty(null);
                    }}
                    aria-label="Close"
                    style={{
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#222222',
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {/* Expand (circle) */}
              <div className="absolute top-4 right-4 z-[1000]">
                <button
                  aria-label={isMapExpanded ? 'Collapse map' : 'Expand map'}
                  onClick={() => setIsMapExpanded((v) => !v)}
                  className="w-10 h-10 bg-white rounded-full border border-gray-200 shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors"
                >
                  {isMapExpanded ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Zoom controls (shared pill with divider) */}
              <div className="absolute top-16 right-4 z-[1000]">
                <div className="bg-white rounded-full border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                  <button
                    aria-label="Zoom in"
                    onClick={() => mapInstanceRef.current?.zoomIn()}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <div className="h-px bg-gray-200" />
                  <button
                    aria-label="Zoom out"
                    onClick={() => mapInstanceRef.current?.zoomOut()}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div ref={footerRef}>
        <Footer />
      </div>

      {/* Load Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
        crossOrigin=""
      />
    </div>
  );
}
