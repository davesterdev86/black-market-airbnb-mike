"""
Authentication routes for user registration, login, and profile management
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import OAuth2PasswordRequestForm
from typing import List, Dict, Any
import logging

# Import services and schemas
from services import auth_service, user_service, ServiceError, ValidationError, NotFoundError, ConflictError
from schemas.auth_schemas import (
    UserRegisterSchema,
    UserLoginSchema,
    TokenSchema,
    UserProfileSchema,
    UserUpdateSchema,
    UserListSchema,
    AuthResponseSchema,
    ErrorResponseSchema
)
from auth.dependencies import get_current_user, get_current_active_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["authentication"])

# Constants for error messages
USER_NOT_FOUND_MSG = "User not found"
INTERNAL_ERROR_MSG = "Internal server error"
INVALID_CREDENTIALS_MSG = "Could not validate credentials"


@router.post("/register", response_model=AuthResponseSchema, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegisterSchema):
    """
    Register a new user

    Args:
        user_data: User registration data

    Returns:
        User profile and success message

    Raises:
        HTTPException: If registration fails
    """
    try:
        # Register user through auth service
        user_profile = auth_service.register_user(user_data.dict())

        return {
            "message": "User registered successfully",
            "user": user_profile
        }

    except ValidationError as e:
        logger.error(f"Registration validation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except ConflictError as e:
        logger.error(f"Registration conflict error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e)
        )
    except ServiceError as e:
        logger.error(f"Registration service error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed due to internal error"
        )


@router.post("/login", response_model=TokenSchema)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Login user and return access token

    Args:
        form_data: OAuth2 password form with username (email) and password

    Returns:
        Access token and token type

    Raises:
        HTTPException: If authentication fails
    """
    try:
        # Login user through auth service
        token_data = auth_service.login_user(form_data.username, form_data.password)
        return token_data

    except HTTPException:
        # Re-raise HTTP exceptions from auth service
        raise
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed due to internal error"
        )


@router.post("/login/json", response_model=TokenSchema)
async def login_json(user_data: UserLoginSchema):
    """
    Login user with JSON payload and return access token

    Args:
        user_data: User login data

    Returns:
        Access token and token type

    Raises:
        HTTPException: If authentication fails
    """
    try:
        # Login user through auth service
        token_data = auth_service.login_user(user_data.email, user_data.password)
        return token_data

    except HTTPException:
        # Re-raise HTTP exceptions from auth service
        raise
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed due to internal error"
        )


@router.get("/me", response_model=UserProfileSchema)
async def get_current_user_profile(current_user: Dict[str, Any] = Depends(get_current_active_user)):
    """
    Get current user profile

    Args:
        current_user: Current authenticated user

    Returns:
        User profile data
    """
    try:
        # Get full user profile
        user_profile = user_service.get_user_profile(current_user["id"])
        return user_profile

    except NotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=USER_NOT_FOUND_MSG
        )
    except ServiceError as e:
        logger.error(f"Error getting user profile: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve user profile"
        )


@router.put("/me", response_model=UserProfileSchema)
async def update_current_user_profile(
    user_update: UserUpdateSchema,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Update current user profile

    Args:
        user_update: User update data
        current_user: Current authenticated user

    Returns:
        Updated user profile
    """
    try:
        # Update user profile through user service
        update_data = user_update.dict(exclude_unset=True)
        updated_user = user_service.update(current_user["id"], update_data)

        # Return updated profile
        return user_service.get_user_profile(updated_user["id"])

    except NotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    except ValidationError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except ServiceError as e:
        logger.error(f"Error updating user profile: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user profile"
        )


@router.get("/users", response_model=List[UserListSchema])
async def get_users(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(10, ge=1, le=100, description="Number of records to return")
):
    """
    Get all users (limited fields for public access)

    Args:
        skip: Number of records to skip
        limit: Number of records to return

    Returns:
        List of users with limited fields
    """
    try:
        users = user_service.get_all(skip, limit)

        # Return limited fields for each user (public data only)
        return [
            {
                "id": user["id"],
                "first_name": user["first_name"],
                "last_name": user["last_name"],
                "profile_picture": user.get("profile_picture"),
                "is_host": user.get("is_host", False),
                "is_verified": user.get("is_verified", False)
            }
            for user in users
        ]

    except ServiceError as e:
        logger.error(f"Error getting users: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve users"
        )


@router.get("/users/{user_id}", response_model=UserProfileSchema)
async def get_user(user_id: int):
    """
    Get user by ID (public profile)

    Args:
        user_id: User ID

    Returns:
        User profile data

    Raises:
        HTTPException: If user not found
    """
    try:
        user = user_service.get_user_profile(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=USER_NOT_FOUND_MSG
            )
        return user

    except NotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=USER_NOT_FOUND_MSG
        )
    except ServiceError as e:
        logger.error(f"Error getting user {user_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve user"
        )


@router.post("/refresh", response_model=TokenSchema)
async def refresh_token(current_user: Dict[str, Any] = Depends(get_current_user)):
    """
    Refresh access token

    Args:
        current_user: Current authenticated user

    Returns:
        New access token
    """
    try:
        # Generate new token through auth service
        token_data = auth_service.create_access_token(
            data={"sub": current_user["email"], "user_id": current_user["id"]}
        )

        return {
            "access_token": token_data,
            "token_type": "bearer"
        }

    except Exception as e:
        logger.error(f"Token refresh error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to refresh token"
        )


@router.post("/logout")
async def logout(current_user: Dict[str, Any] = Depends(get_current_user)):
    """
    Logout user (client-side token removal)

    Args:
        current_user: Current authenticated user

    Returns:
        Success message
    """
    return {"message": "Successfully logged out"}
