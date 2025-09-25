from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Float, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database.base import Base
import json


class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    host_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text)
    property_type = Column(String, nullable=False)  # apartment, house, villa, etc.
    room_type = Column(String, nullable=False)  # entire place, private room, shared room
    max_guests = Column(Integer, nullable=False)
    bedrooms = Column(Integer, nullable=False)
    bathrooms = Column(Integer, nullable=False)
    beds = Column(Integer, nullable=False)
    
    # Location
    address = Column(String, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    country = Column(String, nullable=False)
    postal_code = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    
    # Pricing
    base_price = Column(Float, nullable=False)
    cleaning_fee = Column(Float, default=0.0)
    service_fee = Column(Float, default=0.0)
    security_deposit = Column(Float, default=0.0)
    
    # Amenities
    amenities = Column(Text)  # List of amenities as JSON string
    
    # Rules and policies
    house_rules = Column(Text)
    cancellation_policy = Column(String, default="flexible")
    check_in_time = Column(String, default="15:00")
    check_out_time = Column(String, default="11:00")
    
    # Status
    is_active = Column(Boolean, default=True)
    is_instant_bookable = Column(Boolean, default=False)
    
    # Images
    images = Column(Text)  # List of image URLs as JSON string
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships - using strings to avoid circular imports
    host = relationship("User", back_populates="properties")
    bookings = relationship("Booking", back_populates="property")
    reviews = relationship("Review", back_populates="property")


class PropertyImage(Base):
    __tablename__ = "property_images"

    id = Column(Integer, primary_key=True, index=True)
    property_id = Column(Integer, ForeignKey("properties.id"), nullable=False)
    image_url = Column(String, nullable=False)
    is_primary = Column(Boolean, default=False)
    caption = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
