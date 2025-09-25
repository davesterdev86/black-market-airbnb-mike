/**
 * API service for property-related operations
 */
import { api } from "./apiClient";

// Types
export interface PropertyFilter {
	location?: string;
	min_price?: number;
	max_price?: number;
	property_type?: string;
	room_type?: string;
	guests?: number;
	bedrooms?: number;
	bathrooms?: number;
	instant_bookable?: boolean;
	amenities?: string[];
	page?: number;
	limit?: number;
}

export interface PropertyDetail {
	id: number;
	title: string;
	description: string;
	property_type: string;
	room_type: string;
	max_guests: number;
	bedrooms: number;
	bathrooms: number;
	beds: number;
	address: string;
	city: string;
	state: string;
	country: string;
	postal_code: string;
	latitude: number;
	longitude: number;
	base_price: number;
	cleaning_fee: number;
	service_fee: number;
	security_deposit: number;
	amenities: string[] | string;
	house_rules: string | null;
	cancellation_policy: string;
	check_in_time: string;
	check_out_time: string;
	is_instant_bookable: boolean;
	host_id: number;
	is_active: boolean;
	images: string[] | string;
	created_at: string;
	updated_at: string | null;
	host?: {
		id: number;
		first_name: string;
		last_name: string;
		profile_picture?: string;
		is_verified?: boolean;
	};
	average_rating?: number;
	total_reviews?: number;
	total_bookings?: number;
}

/**
 * Property API service
 */
const propertyService = {
	/**
	 * Get all properties with optional filters
	 */
	getProperties: async (filters?: PropertyFilter) => {
		try {
			return await api.get("/properties", filters);
		} catch (error) {
			console.error("Error fetching properties:", error);
			throw error;
		}
	},

	/**
	 * Get property by ID
	 */
	getPropertyById: async (id: number) => {
		try {
			return await api.get(`/properties/${id}`);
		} catch (error) {
			console.error(`Error fetching property ${id}:`, error);
			throw error;
		}
	},

	/**
	 * Search properties with advanced filters
	 */
	searchProperties: async (searchParams: PropertyFilter) => {
		try {
			return await api.get("/properties/search", searchParams);
		} catch (error) {
			console.error("Error searching properties:", error);
			throw error;
		}
	},

	/**
	 * Get featured properties
	 */
	getFeaturedProperties: async () => {
		try {
			return await api.get("/properties/featured");
		} catch (error) {
			console.error("Error fetching featured properties:", error);
			throw error;
		}
	},

	/**
	 * Get properties by host ID
	 */
	getPropertiesByHost: async (hostId: number) => {
		try {
			return await api.get(`/properties/host/${hostId}`);
		} catch (error) {
			console.error(`Error fetching properties for host ${hostId}:`, error);
			throw error;
		}
	},

	/**
	 * Create a new property listing
	 */
	createProperty: async (propertyData: any) => {
		try {
			return await api.post("/properties", propertyData);
		} catch (error) {
			console.error("Error creating property:", error);
			throw error;
		}
	},

	/**
	 * Update a property listing
	 */
	updateProperty: async (id: number, propertyData: any) => {
		try {
			return await api.put(`/properties/${id}`, propertyData);
		} catch (error) {
			console.error(`Error updating property ${id}:`, error);
			throw error;
		}
	},

	/**
	 * Delete a property listing
	 */
	deleteProperty: async (id: number) => {
		try {
			return await api.delete(`/properties/${id}`);
		} catch (error) {
			console.error(`Error deleting property ${id}:`, error);
			throw error;
		}
	},
};

export default propertyService;
