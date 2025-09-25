from fastapi import APIRouter, HTTPException, status
from typing import List, Optional, Dict, Any
from datetime import datetime

from services import (
    review_service,
    ServiceError,
    ValidationError,
    NotFoundError,
    user_service
)

from schemas.review import (
    PropertyReviewsSummary,
    ReviewStats
)

router = APIRouter(prefix="/reviews", tags=["reviews"])



def fix_date_format(date_string: str) -> str:
    """Fix malformed date strings to proper ISO format"""
    if not date_string:
        return datetime.now().isoformat() + "Z"

    # Handle malformed dates like "2024-May-2024T10:00:00Z"
    try:
        # If it's already a valid ISO format, return as is
        datetime.fromisoformat(date_string.replace('Z', '+00:00'))
        return date_string
    except ValueError:
        # Try to fix common month name issues
        month_mapping = {
            'January': '01', 'February': '02', 'March': '03', 'April': '04',
            'May': '05', 'June': '06', 'July': '07', 'August': '08',
            'September': '09', 'October': '10', 'November': '11', 'December': '12'
        }

        for month_name, month_num in month_mapping.items():
            if month_name in date_string:
                # Replace "2024-May-2024T10:00:00Z" with "2024-05-01T10:00:00Z"
                fixed_date = date_string.replace(f'-{month_name}-', f'-{month_num}-01T' if 'T' not in date_string else f'-{month_num}-01T').replace('T10:00:00Z', 'T10:00:00Z')
                # Clean up any double year like "2024-2024"
                if '2024' in fixed_date and fixed_date.count('2024') > 1:
                    parts = fixed_date.split('T')
                    if len(parts) == 2:
                        date_part = parts[0]
                        time_part = parts[1]
                        # Extract just the year-month-day part
                        date_components = date_part.split('-')
                        if len(date_components) >= 3:
                            year = date_components[0]
                            month = month_num
                            day = '01'
                            fixed_date = f"{year}-{month}-{day}T{time_part}"
                return fixed_date

        # Fallback to current date if parsing fails
        return datetime.now().isoformat() + "Z"

def clean_review_data(review: Dict[str, Any]) -> Dict[str, Any]:
    """Clean review data to ensure proper format"""
    cleaned_review = review.copy()

    # Fix date fields
    if 'created_at' in cleaned_review:
        cleaned_review['created_at'] = fix_date_format(cleaned_review['created_at'])

    if 'host_response_date' in cleaned_review and cleaned_review['host_response_date']:
        cleaned_review['host_response_date'] = fix_date_format(cleaned_review['host_response_date'])

    return cleaned_review

def calculate_average_ratings(reviews: List[Dict[str, Any]]) -> Dict[str, float]:
    """Calculate average ratings from a list of reviews"""
    if not reviews:
        return {
            "overall_rating": 0,
            "cleanliness_rating": 0,
            "accuracy_rating": 0,
            "communication_rating": 0,
            "location_rating": 0,
            "check_in_rating": 0,
            "value_rating": 0
        }

    rating_fields = [
        "overall_rating", "cleanliness_rating", "accuracy_rating",
        "communication_rating", "location_rating", "check_in_rating", "value_rating"
    ]

    averages = {}
    for field in rating_fields:
        total = sum(r.get(field, 0) for r in reviews)
        averages[field] = round(total / len(reviews), 2)

    return averages

@router.get("/", response_model=List[Dict[str, Any]])
async def get_reviews(
    property_id: Optional[int] = None,
    guest_id: Optional[int] = None,
    page: int = 1,
    limit: int = 10
):
    """Get all reviews with optional filtering"""
    reviews = review_service.get_all()

    filtered_reviews = reviews

    if property_id:
        filtered_reviews = [r for r in filtered_reviews if r["property_id"] == property_id]

    if guest_id:
        filtered_reviews = [r for r in filtered_reviews if r["guest_id"] == guest_id]

    # Only return public reviews
    filtered_reviews = [r for r in filtered_reviews if r.get("is_public", True)]

    # Apply pagination (convert page to skip)
    skip = (page - 1) * limit
    end_idx = min(skip + limit, len(filtered_reviews))

    # Enrich with user details
    users = user_service.get_all()

    result = []
    for review in filtered_reviews[skip:end_idx]:
        cleaned_review = clean_review_data(review)
        enriched_review = review_service._enrich_review_with_guest(cleaned_review, users)
        result.append(enriched_review)

    return result


@router.get("/property/{property_id}", response_model=PropertyReviewsSummary)
async def get_property_reviews(
    property_id: int,
    page: int = 1,
    limit: int = 10
):
    """Get reviews for a specific property with summary statistics"""
    reviews = review_service.get_all()
    users = user_service.get_all()

    property_reviews = [r for r in reviews if r["property_id"] == property_id and r.get("is_public", True)]
    average_ratings = calculate_average_ratings(property_reviews)

    return {
        "property_id": property_id,
        "total_reviews": len(property_reviews),
        "average_ratings": average_ratings,
        "reviews": property_reviews
    }

@router.get("/{review_id}", response_model=Dict[str, Any])
async def get_review(review_id: int):
    """Get review by ID"""
    reviews = review_service.get_all()
    users = user_service.get_all()

    for review in reviews:
        if review["id"] == review_id:
            # Only return public reviews
            if not review.get("is_public", True):
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Review not found or not public"
                )

            # Enrich with guest details
            cleaned_review = clean_review_data(review)

            # Use the service's enrich method if available
            if hasattr(review_service, '_enrich_review_with_guest'):
                enriched_review = review_service._enrich_review_with_guest(cleaned_review, users)
                return enriched_review
            return cleaned_review

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Review not found"
    )




@router.put("/{review_id}", response_model=Dict[str, Any])
async def update_review(
    review_id: int,
    overall_rating: Optional[float] = None,
    cleanliness_rating: Optional[float] = None,
    accuracy_rating: Optional[float] = None,
    communication_rating: Optional[float] = None,
    location_rating: Optional[float] = None,
    check_in_rating: Optional[float] = None,
    value_rating: Optional[float] = None,
    comment: Optional[str] = None,
    private_comment: Optional[str] = None
):
    """Update a review (mock implementation)"""
    reviews = review_service.get_all()

    for review in reviews:
        if review["id"] == review_id:
            # In a real implementation, we would validate that the current user is the guest
            # and update the review in the database

            # For mock purposes, we'll return a success message
            updated_review = {**review}

            if overall_rating is not None:
                updated_review["overall_rating"] = overall_rating
            if cleanliness_rating is not None:
                updated_review["cleanliness_rating"] = cleanliness_rating
            if accuracy_rating is not None:
                updated_review["accuracy_rating"] = accuracy_rating
            if communication_rating is not None:
                updated_review["communication_rating"] = communication_rating
            if location_rating is not None:
                updated_review["location_rating"] = location_rating
            if check_in_rating is not None:
                updated_review["check_in_rating"] = check_in_rating
            if value_rating is not None:
                updated_review["value_rating"] = value_rating
            if comment is not None:
                updated_review["comment"] = comment
            if private_comment is not None:
                updated_review["private_comment"] = private_comment

            updated_review["updated_at"] = datetime.now().isoformat()
            updated_review["message"] = "Review updated successfully (mock implementation)"

            return updated_review

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Review not found"
    )
