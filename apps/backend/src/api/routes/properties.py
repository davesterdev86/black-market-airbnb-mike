from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional, Dict, Any
import json
import os
from pathlib import Path

from schemas.property import (
    PropertyResponse, PropertyDetail, PropertySearch
)

router = APIRouter(prefix="/properties", tags=["properties"])

# Load mock data from JSON file
def load_mock_data(file_name: str) -> List[Dict]:
    """Load mock data from JSON files"""
    base_dir = Path(__file__).parent.parent.parent
    data_path = base_dir / "data" / "mock" / file_name

    try:
        with open(data_path, "r") as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading mock data: {e}")
        return []

# Mock data access functions
def get_filtered_properties(filters: Dict[str, Any]) -> List[Dict]:
    """Get properties with filters applied"""
    properties = load_mock_data("properties.json")

    filtered_properties = properties

    if "location" in filters and filters["location"]:
        location = filters["location"].lower()
        filtered_properties = [
            p for p in filtered_properties
            if (p["city"] and location in p["city"].lower()) or
               (p["state"] and location in p["state"].lower()) or
               (p["country"] and location in p["country"].lower())
        ]

    if "min_price" in filters and filters["min_price"] is not None:
        filtered_properties = [
            p for p in filtered_properties
            if p["base_price"] >= filters["min_price"]
        ]

    if "max_price" in filters and filters["max_price"] is not None:
        filtered_properties = [
            p for p in filtered_properties
            if p["base_price"] <= filters["max_price"]
        ]

    if "property_type" in filters and filters["property_type"]:
        filtered_properties = [
            p for p in filtered_properties
            if p["property_type"] == filters["property_type"]
        ]

    if "room_type" in filters and filters["room_type"]:
        filtered_properties = [
            p for p in filtered_properties
            if p["room_type"] == filters["room_type"]
        ]

    if "guests" in filters and filters["guests"]:
        filtered_properties = [
            p for p in filtered_properties
            if p["max_guests"] >= filters["guests"]
        ]

    if "instant_bookable" in filters and filters["instant_bookable"] is not None:
        filtered_properties = [
            p for p in filtered_properties
            if p["is_instant_bookable"] == filters["instant_bookable"]
        ]

    if "amenities" in filters and filters["amenities"]:
        filtered_properties = [
            p for p in filtered_properties
            if all(amenity in p["amenities"] for amenity in filters["amenities"])
        ]

    # Only return active properties
    filtered_properties = [p for p in filtered_properties if p.get("is_active", True)]

    return filtered_properties

@router.get("/", response_model=List[PropertyResponse])
async def get_properties(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    location: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    property_type: Optional[str] = None,
    room_type: Optional[str] = None,
    guests: Optional[int] = None,
    instant_bookable: Optional[bool] = None
):
    """Get all properties with optional filters"""
    filters = {
        "location": location,
        "min_price": min_price,
        "max_price": max_price,
        "property_type": property_type,
        "room_type": room_type,
        "guests": guests,
        "instant_bookable": instant_bookable
    }

    all_properties = get_filtered_properties(filters)

    # Apply pagination
    end_idx = min(skip + limit, len(all_properties))
    return all_properties[skip:end_idx]


@router.get("/search", response_model=List[PropertyResponse])
async def search_properties(
    search_params: PropertySearch = Depends()
):
    """Advanced property search"""
    filters = {
        "location": search_params.location,
        "min_price": search_params.min_price,
        "max_price": search_params.max_price,
        "property_type": search_params.property_type,
        "room_type": search_params.room_type,
        "guests": search_params.guests,
        "instant_bookable": search_params.instant_bookable,
        "amenities": search_params.amenities
    }

    all_properties = get_filtered_properties(filters)

    # Apply pagination
    skip = (search_params.page - 1) * search_params.limit
    end_idx = min(skip + search_params.limit, len(all_properties))
    return all_properties[skip:end_idx]


@router.get("/{property_id}", response_model=PropertyDetail)
async def get_property(property_id: int):
    """Get property by ID with host information"""
    properties = load_mock_data("properties.json")
    users = load_mock_data("users.json")

    # Find the property
    property_obj = None
    for p in properties:
        if p["id"] == property_id:
            property_obj = p
            break

    if not property_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )

    # Get host information
    host_info = {"id": property_obj["host_id"], "first_name": "Unknown", "last_name": "Host"}
    for user in users:
        if user["id"] == property_obj["host_id"]:
            host_info = {
                "id": user["id"],
                "first_name": user["first_name"],
                "last_name": user["last_name"],
                "profile_picture": user["profile_picture"],
                "is_verified": user["is_verified"]
            }
            break

    # Calculate average rating (mock data for now)
    average_rating = 4.5
    total_reviews = 12
    total_bookings = 25

    # Combine all the data
    result = {
        **property_obj,
        "host": host_info,
        "average_rating": average_rating,
        "total_reviews": total_reviews,
        "total_bookings": total_bookings
    }

    return result


# For mock data, we'll implement a simplified version of property creation
@router.post("/", response_model=Dict[str, Any])
async def create_property():
    """Mock property creation - returns success message only"""
    return {
        "message": "Property creation not implemented in mock mode",
        "status": "mock_success"
    }


# For mock data, we'll implement a simplified version of my properties endpoint
@router.get("/my-properties", response_model=List[Dict[str, Any]])
async def get_my_properties():
    """Get current user's properties (mock data)"""
    # In mock mode, we'll return the first few properties as if they belong to the current user
    properties = load_mock_data("properties.json")
    # Return first 3 properties for demo purposes
    return properties[:3]
