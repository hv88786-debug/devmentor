"""
Centralized environment configuration.

All secrets / tunables come from environment variables so the service
stays 12-factor and no keys are ever hardcoded. Uses pydantic-settings
so values can come from the real environment or a local .env file.
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # --- LLM provider (Groq) ---
    groq_api_key: str = ""
    llm_model: str = "openai/gpt-oss-120b"
    llm_max_tokens: int = 8192
    llm_temperature: float = 0.4
    llm_timeout_seconds: int = 60
    llm_max_retries: int = 2

    # --- App / CORS ---
    app_env: str = "development"
    allowed_origins: str = "http://localhost:5173"
    rate_limit_per_minute: int = 10

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    """Cached settings singleton — reads env vars once per process."""
    return Settings()
