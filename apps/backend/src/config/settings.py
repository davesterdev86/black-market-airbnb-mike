try:
    from pydantic_settings import BaseSettings
    PYDANTIC_SETTINGS_AVAILABLE = True
except ImportError:
    try:
        from pydantic import BaseSettings
        PYDANTIC_SETTINGS_AVAILABLE = True
    except ImportError:
        PYDANTIC_SETTINGS_AVAILABLE = False

from typing import Optional, List, Dict, Any
import os
import json
import logging
from pathlib import Path

try:
    from dotenv import load_dotenv
    DOTENV_AVAILABLE = True
except ImportError:
    DOTENV_AVAILABLE = False

# Load environment variables from .env file
env_path = Path(__file__).parent.parent.parent / ".env"
if DOTENV_AVAILABLE:
    load_dotenv(dotenv_path=env_path)


class Settings(BaseSettings):
    # App settings
    app_name: str = "Airbnb Clone API"
    app_version: str = "1.0.0"
    debug: bool = True
    environment: str = "development"  # development, testing, production
    log_level: str = "INFO"  # DEBUG, INFO, WARNING, ERROR, CRITICAL

    # Server settings
    host: str = "0.0.0.0"
    port: int = 8000

    # CORS settings
    allowed_origins: List[str] = [
        "https://airbnb-frontend-omega.vercel.app",
        "http://localhost:3000",
        "http://localhost:5173",
        "https://localhost:3000",
        "https://localhost:5173"
    ]
    cors_origins: Optional[List[str]] = None  # Alternative environment variable name

    # Security
    secret_key: str = "your-super-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # Data settings
    mock_data_path: str = "src/data/mock"

    # File upload
    upload_dir: str = "uploads"
    max_file_size: int = 10 * 1024 * 1024  # 10MB
    allowed_image_types: List[str] = ["image/jpeg", "image/png", "image/webp"]

    # Rate limiting
    rate_limit_per_minute: int = 60
    rate_limit_burst: int = 100

    # Logging setup
    def setup_logging(self):
        """Setup logging configuration"""
        logging.basicConfig(
            level=getattr(logging, self.log_level),
            format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        )

    class Config:
        env_file = ".env"
        case_sensitive = False

    def __init__(self, **kwargs):
        super().__init__(**kwargs)

        # Use cors_origins if provided, otherwise use allowed_origins
        if self.cors_origins:
            self.allowed_origins = self.cors_origins

        # Convert string to list for allowed_origins if needed
        if isinstance(self.allowed_origins, str):
            try:
                self.allowed_origins = json.loads(self.allowed_origins)
            except json.JSONDecodeError:
                self.allowed_origins = [item.strip() for item in self.allowed_origins.split(",") if item.strip()]

        # For production deployment, add the frontend URL to allowed origins
        production_origins = [
            "https://airbnb-frontend-omega.vercel.app",
            "https://localhost:3000",
            "https://localhost:5173",
            "http://localhost:3000",
            "http://localhost:5173"
        ]

        # Merge with existing allowed_origins and remove duplicates
        all_origins = list(set(self.allowed_origins + production_origins))
        self.allowed_origins = all_origins

        # Setup logging
        self.setup_logging()


settings = Settings()
