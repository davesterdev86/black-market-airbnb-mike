from pydantic import BaseModel, validator
from typing import Optional, List, Dict, Any
from datetime import datetime


class RoomBase(BaseModel):
    """Base schema for a room (bookable unit within a house)"""
    name: str  # "Master Bedroom", "Guest Room 1", "Entire Apartment", etc.
    room_type: str  # "Private room", "Shared room", "Entire place"
    max_guests: int
    bedrooms: int
    bathrooms: float
    beds: int
    base_price: float
    cleaning_fee: float = 0.0
    service_fee: float = 0.0
    security_deposit: float = 0.0
    room_amenities: Optional[List[str]] = []  # Room-specific amenities
    is_available: bool = True
    description: Optional[str] = None


class RoomCreate(RoomBase):
    house_id: int


class RoomUpdate(BaseModel):
    name: Optional[str] = None
    room_type: Optional[str] = None
    max_guests: Optional[int] = None
    bedrooms: Optional[int] = None
    bathrooms: Optional[float] = None
    beds: Optional[int] = None
    base_price: Optional[float] = None
    cleaning_fee: Optional[float] = None
    service_fee: Optional[float] = None
    security_deposit: Optional[float] = None
    room_amenities: Optional[List[str]] = None
    is_available: Optional[bool] = None
    description: Optional[str] = None


class RoomResponse(RoomBase):
    id: int
    house_id: int
    images: Optional[List[str]] = []  # Room-specific images
    created_at: datetime
    updated_at: Optional[datetime] = None

    # House information for context
    house_title: Optional[str] = None
    house_city: Optional[str] = None
    house_country: Optional[str] = None
    house_amenities: Optional[List[str]] = []

    class Config:
        from_attributes = True


class RoomDetail(RoomResponse):
    house: Optional[Dict[str, Any]] = None  # Full house information
    average_rating: Optional[float] = None
    total_reviews: int = 0
    total_bookings: int = 0
    availability: Optional[Dict[str, Any]] = None


class RoomSearch(BaseModel):
    location: Optional[str] = None
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    guests: Optional[int] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    room_type: Optional[str] = None
    house_id: Optional[int] = None  # Search rooms within specific house
    amenities: Optional[List[str]] = None
    page: int = 1
    limit: int = 20


# For compatibility with current frontend expectations
class RoomListing(BaseModel):
    """Room listing that looks like current PropertyDetail for frontend compatibility"""
    id: int
    title: str  # Combines house title + room name
    description: str
    property_type: str  # From house
    room_type: str
    max_guests: int
    bedrooms: int
    bathrooms: float
    beds: int
    address: str  # From house
    city: str  # From house
    state: str  # From house
    country: str  # From house
    postal_code: Optional[str] = None  # From house
    latitude: Optional[float] = None  # From house
    longitude: Optional[float] = None  # From house
    base_price: float
    cleaning_fee: float
    service_fee: float
    security_deposit: float
    amenities: List[str]  # Combined house + room amenities
    house_rules: Optional[str] = None  # From house
    cancellation_policy: str  # From house
    check_in_time: str  # From house
    check_out_time: str  # From house
    is_instant_bookable: bool  # From house
    host_id: int  # From house
    is_active: bool
    images: List[str]  # Combined house + room images
    created_at: str
    updated_at: Optional[str] = None
    host: Optional[Dict[str, Any]] = None  # From house
    average_rating: Optional[float] = None
    total_reviews: int = 0
    total_bookings: int = 0
    # Additional fields for frontend compatibility
    rating: Optional[float] = None
    is_new: Optional[bool] = None
    is_guest_favorite: Optional[bool] = None
    filter: Optional[str] = None  # From house property_type
    section: Optional[int] = None
    house_id: int  # Reference to parent house
