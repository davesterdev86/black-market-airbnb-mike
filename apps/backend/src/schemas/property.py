from pydantic import BaseModel, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
import json


class PropertyBase(BaseModel):
    title: str
    description: Optional[str] = None
    property_type: str
    room_type: str
    max_guests: int
    bedrooms: int
    bathrooms: int
    beds: int
    address: str
    city: str
    state: str
    country: str
    postal_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    base_price: float
    cleaning_fee: float = 0.0
    service_fee: float = 0.0
    security_deposit: float = 0.0
    amenities: Optional[List[str]] = []  # Array of strings
    house_rules: Optional[str] = None
    cancellation_policy: str = "flexible"
    check_in_time: str = "15:00"
    check_out_time: str = "11:00"
    is_instant_bookable: bool = False


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    max_guests: Optional[int] = None
    base_price: Optional[float] = None
    cleaning_fee: Optional[float] = None
    service_fee: Optional[float] = None
    security_deposit: Optional[float] = None
    amenities: Optional[List[str]] = None
    house_rules: Optional[str] = None
    is_active: Optional[bool] = None
    is_instant_bookable: Optional[bool] = None


class PropertyResponse(PropertyBase):
    id: int
    host_id: int
    is_active: bool
    images: Optional[List[str]] = []  # Array of strings
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class PropertyDetail(PropertyResponse):
    host: Dict[str, Any]
    average_rating: Optional[float] = None
    total_reviews: int = 0
    total_bookings: int = 0


class PropertySearch(BaseModel):
    location: Optional[str] = None
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    guests: Optional[int] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    property_type: Optional[str] = None
    room_type: Optional[str] = None
    amenities: Optional[List[str]] = None
    instant_bookable: Optional[bool] = None
    page: int = 1
    limit: int = 20


class PropertyImageCreate(BaseModel):
    image_url: str
    is_primary: bool = False
    caption: Optional[str] = None


class PropertyImageResponse(PropertyImageCreate):
    id: int
    property_id: int
    created_at: datetime

    class Config:
        from_attributes = True
