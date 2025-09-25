from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional, Dict, Any

from schemas.room import (
    RoomResponse, RoomDetail, RoomSearch, RoomCreate, RoomUpdate, RoomListing
)

# Import our service layer
from services import property_service, user_service, ServiceError, ValidationError, NotFoundError

# Import the centralized data manager
from utils.data_manager import users_manager

router = APIRouter(prefix="/rooms", tags=["rooms"])

# Constants
DEFAULT_TIMESTAMP = "2024-01-01T00:00:00"
PROPERTIES_JSON_FILE = "properties.json"
USERS_JSON_FILE = "users.json"

def transform_room_data(property_data: Dict) -> Dict:
    """Transform JSON property data to room schema (bookable unit)"""
    # Handle location data
    location = property_data.get("location", {})

    # Handle guest capacity
    guest_capacity = property_data.get("guestCapacity", {})
    max_guests = property_data.get("max_guests") or guest_capacity.get("adults", 2)

    # Handle availability
    availability = property_data.get("availability", {})

    return {
        "id": int(property_data.get("id", 0)),
        "house_id": int(property_data.get("id", 0)),  # For now, 1:1 mapping
        "name": f"Entire {property_data.get('propertyType', 'Property')}",
        "room_type": property_data.get("roomType", "Entire home/apt"),
        "max_guests": max_guests,
        "bedrooms": property_data.get("bedrooms", 1),
        "bathrooms": float(property_data.get("bathrooms", 1)),
        "beds": property_data.get("beds", 1),
        "base_price": float(property_data.get("price", 0)),
        "cleaning_fee": 0.0,
        "service_fee": 0.0,
        "security_deposit": 0.0,
        "room_amenities": [],  # Room-specific amenities
        "is_available": True,
        "description": property_data.get("description", ""),
        "images": property_data.get("images", []),
        "created_at": DEFAULT_TIMESTAMP,
        "updated_at": DEFAULT_TIMESTAMP,
        # House context information
        "house_title": property_data.get("house-title", property_data.get("title_1", "No Title")),
        "house_city": property_data.get("city", ""),
        "house_country": property_data.get("country", ""),
        "house_amenities": property_data.get("amenities", []),
        # Additional fields for frontend compatibility
        "average_rating": property_data.get("rating", property_data.get("house_rating", 0)),
        "total_reviews": property_data.get("rating_count", 0),
        "total_bookings": property_data.get("rating_count", 0) * 2
    }

def transform_to_room_listing(property_data: Dict) -> Dict:
    """Transform to RoomListing format for frontend compatibility"""
    location = property_data.get("location", {})
    guest_capacity = property_data.get("guestCapacity", {})
    max_guests = property_data.get("max_guests") or guest_capacity.get("adults", 2)
    availability = property_data.get("availability", {})

    return {
        "id": int(property_data.get("id", 0)),
        "title": property_data.get("house-title", property_data.get("title_1", "No Title")),
        "description": property_data.get("description", ""),
        "property_type": property_data.get("propertyType", "Unknown"),
        "room_type": property_data.get("roomType", "Entire home/apt"),
        "max_guests": max_guests,
        "bedrooms": property_data.get("bedrooms", 1),
        "bathrooms": float(property_data.get("bathrooms", 1)),
        "beds": property_data.get("beds", 1),
        "address": location.get("address", ""),
        "city": property_data.get("city", ""),
        "state": property_data.get("state", ""),
        "country": property_data.get("country", ""),
        "postal_code": property_data.get("postal_code", ""),
        "latitude": location.get("lat"),
        "longitude": location.get("lng"),
        "base_price": float(property_data.get("price", 0)),
        "cleaning_fee": 0.0,
        "service_fee": 0.0,
        "security_deposit": 0.0,
        "amenities": property_data.get("amenities", []),
        "house_rules": "",
        "cancellation_policy": "flexible",
        "check_in_time": availability.get("checkInTime", "15:00"),
        "check_out_time": availability.get("checkOutTime", "11:00"),
        "is_instant_bookable": availability.get("instantBook", False),
        "host_id": 1,  # Default host ID
        "is_active": True,
        "images": property_data.get("images", []),
        "created_at": DEFAULT_TIMESTAMP,
        "updated_at": DEFAULT_TIMESTAMP,
        "host": None,  # Will be populated separately if needed
        "average_rating": property_data.get("rating", property_data.get("house_rating", 0)),
        "total_reviews": property_data.get("rating_count", 0),
        "total_bookings": property_data.get("rating_count", 0) * 2,
        # Additional fields for frontend compatibility
        "rating": property_data.get("rating", property_data.get("house_rating", 0)),
        "is_new": property_data.get("is_new", False),
        "is_guest_favorite": property_data.get("isGuestFavorite", False),
        "filter": property_data.get("filter", ""),
        "section": property_data.get("section", 1),
        "house_id": int(property_data.get("id", 0))
    }

# Mock data access functions
def get_filtered_rooms(filters: Dict[str, Any]) -> List[Dict]:
    """Get rooms with filters applied"""
    properties = property_service.get_all()

    # Transform properties to room listings for frontend compatibility
    transformed_rooms = [transform_to_room_listing(p) for p in properties]
    filtered_rooms = transformed_rooms

    if "location" in filters and filters["location"]:
        location = filters["location"].lower()
        filtered_rooms = [
            r for r in filtered_rooms
            if (r["city"] and location in r["city"].lower()) or
               (r["state"] and location in r["state"].lower()) or
               (r["country"] and location in r["country"].lower())
        ]

    if "min_price" in filters and filters["min_price"] is not None:
        filtered_rooms = [
            r for r in filtered_rooms
            if r["base_price"] >= filters["min_price"]
        ]

    if "max_price" in filters and filters["max_price"] is not None:
        filtered_rooms = [
            r for r in filtered_rooms
            if r["base_price"] <= filters["max_price"]
        ]

    if "room_type" in filters and filters["room_type"]:
        filtered_rooms = [
            r for r in filtered_rooms
            if r["room_type"] == filters["room_type"]
        ]

    if "guests" in filters and filters["guests"]:
        filtered_rooms = [
            r for r in filtered_rooms
            if r["max_guests"] >= filters["guests"]
        ]

    if "house_id" in filters and filters["house_id"]:
        filtered_rooms = [
            r for r in filtered_rooms
            if r["house_id"] == filters["house_id"]
        ]

    if "amenities" in filters and filters["amenities"]:
        filtered_rooms = [
            r for r in filtered_rooms
            if all(amenity in r["amenities"] for amenity in filters["amenities"])
        ]

    # Only return active rooms
    filtered_rooms = [r for r in filtered_rooms if r.get("is_active", True)]

    return filtered_rooms


@router.get("/", response_model=List[RoomListing], summary="Get bookable rooms with house context")
async def get_rooms(
    page: int = Query(1, ge=1, description="Page number (starts from 1)"),
    limit: int = Query(20, ge=0, le=100, description="Number of rooms per page (0 = return all)"),
    location: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    room_type: Optional[str] = None,
    guests: Optional[int] = None,
    house_id: Optional[int] = None,
    amenities: Optional[List[str]] = Query(None)
):
    """
    Get bookable rooms with their house context for booking interface.

    ✅ **Recommended for booking/listing interfaces**

    This endpoint returns room data (pricing, capacity, availability) combined with
    house context (location, amenities, host info) in a format compatible with
    the current frontend PropertyDetail interface.

    For pure house data without room details, use `/api/houses/` instead.

    - **page**: Page number (starts from 1)
    - **limit**: Number of rooms per page (0 = return all rooms)
    - **house_id**: Filter rooms within a specific house
    - Other parameters are filters for searching rooms
    """
    filters = {
        "location": location,
        "min_price": min_price,
        "max_price": max_price,
        "room_type": room_type,
        "guests": guests,
        "house_id": house_id,
        "amenities": amenities
    }

    all_rooms = get_filtered_rooms(filters)

    # If limit is 0, return all rooms without pagination
    if limit == 0:
        return all_rooms

    # Apply pagination using page and limit
    skip = (page - 1) * limit
    end_idx = min(skip + limit, len(all_rooms))
    return all_rooms[skip:end_idx]


@router.get("/search", response_model=List[RoomListing])
async def search_rooms(
    search_params: RoomSearch = Depends()
):
    """Advanced room search"""
    filters = {
        "location": search_params.location,
        "min_price": search_params.min_price,
        "max_price": search_params.max_price,
        "room_type": search_params.room_type,
        "guests": search_params.guests,
        "house_id": search_params.house_id,
        "amenities": search_params.amenities
    }

    all_rooms = get_filtered_rooms(filters)

    # Apply pagination
    skip = (search_params.page - 1) * search_params.limit
    end_idx = min(skip + search_params.limit, len(all_rooms))
    return all_rooms[skip:end_idx]


@router.get("/{room_id}", response_model=RoomDetail)
async def get_room(room_id: int):
    """Get room by ID with house information"""
    properties = property_service.get_all()
    users = user_service.get_all()

    # Find the room (property)
    room_obj = None
    for p in properties:
        if int(p["id"]) == room_id:
            room_obj = p
            break

    if not room_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Room not found"
        )

    # Transform room data
    transformed_room = transform_room_data(room_obj)

    # Get house information (same as room for now in 1:1 mapping)
    location = room_obj.get("location", {})
    availability = room_obj.get("availability", {})

    house_info = {
        "id": transformed_room["house_id"],
        "title": room_obj.get("house-title", room_obj.get("title_1", "No Title")),
        "property_type": room_obj.get("propertyType", "Unknown"),
        "city": room_obj.get("city", ""),
        "country": room_obj.get("country", ""),
        "amenities": room_obj.get("amenities", []),
        "check_in_time": availability.get("checkInTime", "15:00"),
        "check_out_time": availability.get("checkOutTime", "11:00"),
        "house_rules": "",
        "cancellation_policy": "flexible"
    }

    # Combine all the data
    result = {
        **transformed_room,
        "house": house_info
    }

    return result


# For mock data, simplified creation endpoints
@router.post("/", response_model=Dict[str, Any])
async def create_room():
    """Mock room creation - returns success message only"""
    return {
        "message": "Room creation not implemented in mock mode",
        "status": "mock_success"
    }


@router.get("/house/{house_id}/rooms", response_model=List[RoomResponse])
async def get_rooms_by_house(house_id: int):
    """Get all rooms for a specific house"""
    properties = property_service.get_all()

    # Find the house
    house_obj = None
    for p in properties:
        if int(p["id"]) == house_id:
            house_obj = p
            break

    if not house_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="House not found"
        )

    # Transform to room format
    room = transform_room_data(house_obj)
    return [room]
