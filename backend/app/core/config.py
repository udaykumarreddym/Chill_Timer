from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Loads application settings from the .env file.
    """
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int

    class Config:
        env_file = ".env"

settings = Settings()