import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Base Configuration
    PROJECT_NAME: str = "Healthcare HCP CRM Backend"
    API_V1_STR: str = "/api"
    
    # Database Configuration
    DB_USER: str = os.getenv("DB_USER", "postgres")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "123456")
    DB_HOST: str = os.getenv("DB_HOST", "127.0.0.1")
    DB_PORT: str = os.getenv("DB_PORT", "5432")
    DB_NAME: str = os.getenv("DB_NAME", "healthcare_crm")
    
    @property
    def DATABASE_URL(self) -> str:
        return f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
    
    @property
    def ADMIN_DATABASE_URL(self) -> str:
        # Default connection string to check and create the database
        return f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/postgres"

    # JWT Authentication Configuration
    JWT_SECRET: str = os.getenv("JWT_SECRET", "8c12a838531086a9f5d3419089201f80145efbde892e8fa4109823f7d83818e9")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # Groq API Configuration
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_CONTEXT_MODEL: str = "llama-3.1-8b-instant"
    
    class Config:
        case_sensitive = True

settings = Settings()
