import {
  Room,
  RoomFilters,
  PaginationParams,
  ApiResponse,
  PaginatedResponse,
  Booking,
  Payment,
  Review,
} from '../types';
import { dataService } from '../services/dataService';

/**
 * Modern API layer for room-related operations
 * Provides a clean interface to the DataService with proper error handling,
 * caching, and fallback strategies for robust data management.
 */

// API Response wrapper for consistent error handling
function createApiResponse<T>(
  data: T,
  success: boolean = true,
  error?: string | undefined,
): ApiResponse<T> {
  const response: ApiResponse<T> = { data, success };
  if (error !== undefined) {
    response.error = error;
  }
  return response;
}

function createPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number = 1,
  limit: number = 20,
): PaginatedResponse<T> {
  return {
    data,
    success: true,
    meta: {
      total,
      page,
      limit,
      hasMore: page * limit < total,
    },
  };
}

/**
 * Get available room filters/categories
 * Returns an array of unique filter options available in the dataset
 */
export async function getRoomFilters(): Promise<
  ApiResponse<Array<{ filter: string; iconName: string; iconPath: string; isSelected?: boolean }>>
> {
  try {
    const rooms = await dataService.getRoomsData();
    const uniqueFilters = [...new Set(rooms.map((room) => room.filter))];

    const filterOptions = uniqueFilters.map((filter) => ({
      filter,
      iconName: filter.toLowerCase().replace(/\s+/g, '-'),
      iconPath: `/icons/${filter.toLowerCase().replace(/\s+/g, '-')}.svg`,
      isSelected: false,
    }));

    return createApiResponse(filterOptions);
  } catch (error) {
    console.error('Error fetching room filters:', error);

    // Return default filter options as fallback
    const defaultFilters = [
      'Beach',
      'Cabins',
      'Top cities',
      'Countryside',
      'Beachfront',
      'Lake',
      'Desert',
      'Tropical',
      'Amazing pools',
      'Amazing views',
    ];

    const fallbackOptions = defaultFilters.map((filter) => ({
      filter,
      iconName: filter.toLowerCase().replace(/\s+/g, '-'),
      iconPath: `/icons/${filter.toLowerCase().replace(/\s+/g, '-')}.svg`,
      isSelected: false,
    }));

    return createApiResponse(
      fallbackOptions,
      false,
      error instanceof Error ? error.message : 'Unknown error',
    );
  }
}

/**
 * Legacy support for getRooms function - maps to getRoomFilters
 * @deprecated Use getRoomFilters instead for better error handling
 */
export async function getRooms(): Promise<{ filter: string }[]> {
  try {
    const response = await getRoomFilters();
    return response.data.map(({ filter }) => ({ filter }));
  } catch (error) {
    console.error('Error in getRooms (legacy):', error);
    return [{ filter: 'Beach' }, { filter: 'Cabins' }, { filter: 'Top cities' }];
  }
}

/**
 * Get all rooms with optional validation
 */
export async function getAllRooms(): Promise<ApiResponse<Room[]>> {
  try {
    const rooms = await dataService.getRoomsData();
    return createApiResponse(rooms);
  } catch (error) {
    console.error('Error fetching all rooms:', error);
    return createApiResponse(
      [],
      false,
      error instanceof Error ? error.message : 'Failed to fetch rooms',
    );
  }
}

/**
 * Legacy support for getAllRows
 * @deprecated Use getAllRooms instead
 */
export async function getAllRows(): Promise<Room[]> {
  try {
    const response = await getAllRooms();
    return response.data;
  } catch (error) {
    console.error('Error in getAllRows (legacy):', error);
    return [];
  }
}

/**
 * Get user's wishlist/favorites
 */
export async function getWishList(ids?: Array<string | number>): Promise<ApiResponse<Room[]>> {
  try {
    if (!ids || ids.length === 0) {
      return createApiResponse([]);
    }

    const stringIds = ids.map((id) => String(id));
    const favorites = await dataService.getUserFavorites(stringIds);
    return createApiResponse(favorites);
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return createApiResponse(
      [],
      false,
      error instanceof Error ? error.message : 'Failed to fetch wishlist',
    );
  }
}

/**
 * Get specific room information by ID
 */
export async function getRoomInfo(id: string | number): Promise<ApiResponse<Room | null>> {
  try {
    const room = await dataService.getRoomById(String(id));
    return createApiResponse(room);
  } catch (error) {
    console.error('Error fetching room info:', error);
    return createApiResponse(
      null,
      false,
      error instanceof Error ? error.message : 'Room not found',
    );
  }
}

/**
 * Get all bookings
 */
export async function getBookings(): Promise<ApiResponse<Booking[]>> {
  try {
    const bookings = await dataService.getBookingsData();
    return createApiResponse(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return createApiResponse(
      [],
      false,
      error instanceof Error ? error.message : 'Failed to fetch bookings',
    );
  }
}

/**
 * Legacy support for booking function
 * @deprecated Use getBookings instead
 */
export async function booking(): Promise<Booking[]> {
  try {
    const response = await getBookings();
    return response.data;
  } catch (error) {
    console.error('Error in booking (legacy):', error);
    return [];
  }
}

/**
 * Get specific booking by ID
 */
export async function getBooking(bookingId: string): Promise<ApiResponse<Booking | null>> {
  try {
    const bookings = await dataService.getBookingsData();
    const booking = bookings.find((b) => b.id === bookingId);

    if (!booking) {
      return createApiResponse(null, false, 'Booking not found');
    }

    return createApiResponse(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    return createApiResponse(
      null,
      false,
      error instanceof Error ? error.message : 'Failed to fetch booking',
    );
  }
}

/**
 * Update existing booking
 */
export async function updateBooking(
  bookingId: string,
  updateData: Partial<Booking>,
): Promise<ApiResponse<{ bookingId: string }>> {
  try {
    // In a real application, this would make an API call to update the booking
    console.log('Update booking:', bookingId, updateData);

    // Simulate update operation
    await new Promise((resolve) => setTimeout(resolve, 100));

    return createApiResponse({ bookingId });
  } catch (error) {
    console.error('Error updating booking:', error);
    return createApiResponse(
      { bookingId },
      false,
      error instanceof Error ? error.message : 'Failed to update booking',
    );
  }
}

/**
 * Create new room booking
 */
export async function bookRoom(
  propertyId: string,
  bookingData: Omit<Booking, 'id' | 'created_at' | 'updated_at'>,
): Promise<ApiResponse<{ bookingId: string }>> {
  try {
    // In a real application, this would make an API call to create the booking
    console.log('Create booking for property:', propertyId, bookingData);

    // Simulate booking creation
    await new Promise((resolve) => setTimeout(resolve, 200));

    const bookingId = `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return createApiResponse({ bookingId });
  } catch (error) {
    console.error('Error creating booking:', error);
    return createApiResponse(
      { bookingId: '' },
      false,
      error instanceof Error ? error.message : 'Failed to create booking',
    );
  }
}

/**
 * Get payment information
 */
export async function getPayments(): Promise<ApiResponse<Payment[]>> {
  try {
    const payments = await dataService.getPaymentsData();
    return createApiResponse(payments);
  } catch (error) {
    console.error('Error fetching payments:', error);
    return createApiResponse(
      [],
      false,
      error instanceof Error ? error.message : 'Failed to fetch payments',
    );
  }
}

/**
 * Fetch rooms with advanced filtering and pagination
 */
export async function fetchRoomsWithFilters(
  filters?: RoomFilters,
  pagination?: PaginationParams,
): Promise<PaginatedResponse<Room>> {
  try {
    const defaultPagination: PaginationParams = {
      page: 1,
      limit: 20,
      offset: 0,
      ...pagination,
    };

    const result = await dataService.getFilteredRooms(filters || {}, defaultPagination);

    return createPaginatedResponse(
      result.data,
      result.meta?.total || result.data.length,
      defaultPagination.page,
      defaultPagination.limit,
    );
  } catch (error) {
    console.error('Error fetching filtered rooms:', error);
    return {
      data: [],
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch rooms',
      meta: {
        total: 0,
        page: pagination?.page || 1,
        limit: pagination?.limit || 20,
        hasMore: false,
      },
    };
  }
}

/**
 * Legacy support for fetchRowsWithOptions
 * @deprecated Use fetchRoomsWithFilters instead
 */
export async function fetchRowsWithOptions(
  ids?: string[],
  option?: string,
  country?: string,
  city?: string,
  start: number = 0,
  end: number = 15,
): Promise<Room[]> {
  try {
    const filters: RoomFilters = {};
    const pagination: PaginationParams = {
      offset: start,
      limit: end - start + 1,
    };

    if (ids && ids.length > 0) {
      filters.ids = ids;
    }
    if (option) {
      filters.filter = option;
    }
    if (country) {
      filters.country = country;
    }
    if (city) {
      filters.city = city;
    }

    const result = await fetchRoomsWithFilters(filters, pagination);
    return result.data;
  } catch (error) {
    console.error('Error in fetchRowsWithOptions (legacy):', error);
    return [];
  }
}

/**
 * Search rooms by text query with advanced matching
 */
export async function searchRooms(
  query: string,
  limit: number = 20,
  filters?: Omit<RoomFilters, 'ids'>,
): Promise<PaginatedResponse<Room>> {
  try {
    const searchResults = await dataService.searchRooms(query, limit);

    // Apply additional filters if provided
    let filteredResults = searchResults;
    if (filters) {
      filteredResults = searchResults.filter((room) => {
        if (
          filters.country &&
          !room.country.toLowerCase().includes(filters.country.toLowerCase())
        ) {
          return false;
        }
        if (filters.city && !room.city.toLowerCase().includes(filters.city.toLowerCase())) {
          return false;
        }
        if (filters.filter && room.filter !== filters.filter) {
          return false;
        }
        if (filters.minPrice && room.price < filters.minPrice) {
          return false;
        }
        if (filters.maxPrice && room.price > filters.maxPrice) {
          return false;
        }
        if (filters.guests && room.max_guests < filters.guests) {
          return false;
        }
        if (filters.bedrooms && room.bedrooms < filters.bedrooms) {
          return false;
        }
        if (filters.amenities && filters.amenities.length > 0) {
          const hasAllAmenities = filters.amenities.every((amenity) =>
            room.amenities.some((roomAmenity) =>
              roomAmenity.toLowerCase().includes(amenity.toLowerCase()),
            ),
          );
          if (!hasAllAmenities) return false;
        }
        if (filters.propertyType && room.propertyType !== filters.propertyType) {
          return false;
        }
        if (filters.instantBook !== undefined && room.instant_book !== filters.instantBook) {
          return false;
        }
        return true;
      });
    }

    return createPaginatedResponse(
      filteredResults.slice(0, limit),
      filteredResults.length,
      1,
      limit,
    );
  } catch (error) {
    console.error('Error searching rooms:', error);
    return {
      data: [],
      success: false,
      error: error instanceof Error ? error.message : 'Search failed',
      meta: {
        total: 0,
        page: 1,
        limit,
        hasMore: false,
      },
    };
  }
}

/**
 * Get rooms by category/filter with pagination
 */
export async function getRoomsByCategory(
  category: string,
  limit: number = 20,
  page: number = 1,
): Promise<PaginatedResponse<Room>> {
  try {
    const filters: RoomFilters = { filter: category };
    const pagination: PaginationParams = {
      limit,
      page,
      offset: (page - 1) * limit,
    };

    return await fetchRoomsWithFilters(filters, pagination);
  } catch (error) {
    console.error('Error fetching rooms by category:', error);
    return {
      data: [],
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch category rooms',
      meta: {
        total: 0,
        page,
        limit,
        hasMore: false,
      },
    };
  }
}

/**
 * Get room reviews with pagination
 */
export async function getRoomReviews(
  roomId: string,
  limit: number = 10,
  offset: number = 0,
): Promise<PaginatedResponse<Review>> {
  try {
    const room = await dataService.getRoomById(roomId);

    if (!room || !room.reviews) {
      return createPaginatedResponse([], 0, 1, limit);
    }

    const reviews = room.reviews.slice(offset, offset + limit);

    return createPaginatedResponse(
      reviews,
      room.reviews.length,
      Math.floor(offset / limit) + 1,
      limit,
    );
  } catch (error) {
    console.error('Error fetching room reviews:', error);
    return {
      data: [],
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch reviews',
      meta: {
        total: 0,
        page: Math.floor(offset / limit) + 1,
        limit,
        hasMore: false,
      },
    };
  }
}

/**
 * Get rooms with similar amenities or characteristics
 */
export async function getSimilarRooms(
  roomId: string,
  limit: number = 5,
): Promise<ApiResponse<Room[]>> {
  try {
    const targetRoom = await dataService.getRoomById(roomId);

    if (!targetRoom) {
      return createApiResponse([], false, 'Target room not found');
    }

    const allRooms = await dataService.getRoomsData();

    // Find similar rooms based on filter, price range, and amenities
    const similarRooms = allRooms
      .filter((room) => room.id !== roomId)
      .map((room) => {
        let similarityScore = 0;

        // Same filter category
        if (room.filter === targetRoom.filter) similarityScore += 3;

        // Similar price range (within 20%)
        const priceDiff = Math.abs(room.price - targetRoom.price) / targetRoom.price;
        if (priceDiff <= 0.2) similarityScore += 2;

        // Similar guest capacity
        if (room.max_guests === targetRoom.max_guests) similarityScore += 1;

        // Common amenities
        const commonAmenities = room.amenities.filter((amenity) =>
          targetRoom.amenities.includes(amenity),
        );
        similarityScore += commonAmenities.length * 0.5;

        // Same location
        if (room.city === targetRoom.city) similarityScore += 2;
        if (room.country === targetRoom.country) similarityScore += 1;

        return { room, similarityScore };
      })
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, limit)
      .map((item) => item.room);

    return createApiResponse(similarRooms);
  } catch (error) {
    console.error('Error fetching similar rooms:', error);
    return createApiResponse(
      [],
      false,
      error instanceof Error ? error.message : 'Failed to fetch similar rooms',
    );
  }
}

export default {
  getRoomFilters,
  getAllRooms,
  getWishList,
  getRoomInfo,
  getBookings,
  getBooking,
  updateBooking,
  bookRoom,
  getPayments,
  fetchRoomsWithFilters,
  searchRooms,
  getRoomsByCategory,
  getRoomReviews,
  getSimilarRooms,
};
