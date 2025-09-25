from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional, Dict, Any
from datetime import datetime

# Import our service layer
from services import booking_service, ServiceError, ValidationError, NotFoundError

router = APIRouter(prefix="/bookings", tags=["bookings"])

@router.get("/", response_model=List[Dict[str, Any]])
async def get_bookings(
    guest_id: Optional[int] = None,
    property_id: Optional[int] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 10
):
    """Get all bookings with optional filtering"""
    try:
        filters = {}
        if guest_id:
            filters["guest_id"] = guest_id
        if property_id:
            filters["property_id"] = property_id
        if status:
            filters["status"] = status

        return booking_service.get_all(skip=skip, limit=limit, filters=filters)
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/my-bookings", response_model=List[Dict[str, Any]])
async def get_my_bookings(
    skip: int = 0,
    limit: int = 10,
    booking_status: Optional[str] = None
):
    """Get current user's bookings"""
    try:
        # In a real implementation, we would get current_user.id from authentication
        # For mock purposes, we'll use user with ID 3
        mock_user_id = 3

        return booking_service.get_user_bookings(
            user_id=mock_user_id,
            status=booking_status
        )[skip:skip+limit]
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/{booking_id}", response_model=Dict[str, Any])
async def get_booking(booking_id: int):
    """Get a specific booking by ID"""
    try:
        return booking_service.get_by_id(booking_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
async def create_booking(booking_data: Dict[str, Any]):
    """Create a new booking"""
    try:
        # Calculate total price and create booking
        return booking_service.create_booking(booking_data)
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.put("/{booking_id}", response_model=Dict[str, Any])
async def update_booking(booking_id: int, updates: Dict[str, Any]):
    """Update a booking"""
    try:
        return booking_service.update(booking_id, updates)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/{booking_id}/confirm", response_model=Dict[str, Any])
async def confirm_booking(booking_id: int):
    """Confirm a pending booking"""
    try:
        return booking_service.confirm_booking(booking_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/{booking_id}/cancel", response_model=Dict[str, Any])
async def cancel_booking(booking_id: int, cancellation_data: Optional[Dict[str, Any]] = None):
    """Cancel a booking"""
    try:
        reason = cancellation_data.get("reason") if cancellation_data else None
        return booking_service.cancel_booking(booking_id, reason)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/property/{property_id}", response_model=List[Dict[str, Any]])
async def get_property_bookings(
    property_id: int,
    booking_status: Optional[str] = None,
    skip: int = 0,
    limit: int = 20
):
    """Get bookings for a specific property"""
    try:
        bookings = booking_service.get_property_bookings(property_id, booking_status)
        # Apply pagination
        end_idx = min(skip + limit, len(bookings))
        return bookings[skip:end_idx]
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post("/calculate-price", response_model=Dict[str, Any])
async def calculate_booking_price(booking_data: Dict[str, Any]):
    """Calculate total price for a booking"""
    try:
        total_price = booking_service.calculate_total_price(booking_data)
        return {"total_price": total_price}
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except ServiceError as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
        property_data = property_dict.get(booking["property_id"], {})
        result.append({
            **booking,
            "property": {
                "id": property_data.get("id"),
                "title": property_data.get("title"),
                "property_type": property_data.get("property_type"),
                "city": property_data.get("city"),
                "state": property_data.get("state"),
                "country": property_data.get("country"),
                "image": property_data.get("images", [])[0] if property_data.get("images") else None
            }
        })

    return result

@router.get("/{booking_id}", response_model=Dict[str, Any])
async def get_booking(booking_id: int):
    """Get booking by ID"""
    booking = bookings_manager.find_by_id("bookings", booking_id)

    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    # Add property and guest details
    property_data = properties_manager.find_by_id("properties", booking["property_id"]) or {}
    guest_data = users_manager.find_by_id("users", booking["guest_id"]) or {}

    return {
        **booking,
        "property": {
            "id": property_data.get("id"),
            "title": property_data.get("title"),
            "property_type": property_data.get("property_type"),
            "city": property_data.get("city"),
            "state": property_data.get("state"),
            "country": property_data.get("country"),
            "image": property_data.get("images", [])[0] if property_data.get("images") else None
        },
        "guest": {
            "id": guest_data.get("id"),
            "first_name": guest_data.get("first_name"),
            "last_name": guest_data.get("last_name"),
            "profile_picture": guest_data.get("profile_picture")
        }
    }

@router.post("/", response_model=Dict[str, Any])
async def create_booking(
    property_id: int,
    check_in_date: str,
    check_out_date: str,
    number_of_guests: int
):
    """Create a new booking (mock implementation)"""
    # Validate property exists
    property_data = properties_manager.find_by_id("properties", property_id)

    if not property_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property not found"
        )

    # In a real implementation, we would validate dates, availability, etc.
    # and create a real booking in the database

    # Create new booking using data manager
    new_booking_data = {
        "guest_id": 3,  # Mock user ID
        "property_id": property_id,
        "check_in_date": check_in_date,
        "check_out_date": check_out_date,
        "number_of_guests": number_of_guests,
        "base_price": property_data["base_price"],
        "cleaning_fee": property_data["cleaning_fee"],
        "service_fee": property_data["service_fee"],
        "total_price": property_data["base_price"] * 5 + property_data["cleaning_fee"] + property_data["service_fee"],
        "status": "pending",
        "payment_status": "pending"
    }

    # Create the booking using data manager
    created_booking = bookings_manager.create("bookings", new_booking_data)
    created_booking["message"] = "Booking created successfully"

    return created_booking

@router.put("/{booking_id}/cancel", response_model=Dict[str, Any])
async def cancel_booking(booking_id: int):
    """Cancel a booking (mock implementation)"""
    booking = bookings_manager.find_by_id("bookings", booking_id)

    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found"
        )

    # Update booking status using data manager
    updates = {
        "status": "cancelled",
        "payment_status": "refunded",
        "cancelled_at": datetime.now().isoformat()
    }

    updated_booking = bookings_manager.update("bookings", booking_id, updates)
    updated_booking["message"] = "Booking cancelled successfully"

    return updated_booking
