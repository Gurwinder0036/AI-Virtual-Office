"""Environment-driven settings for the Python agent engine."""
from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv
from pydantic_settings import BaseSettings, SettingsConfigDict

ENGINE_DIR = Path(__file__).resolve().parent.parent
WORKSPACE_PARENT = ENGINE_DIR.parent


def load_env_files() -> None:
    """Load optional root and engine .env files without overriding real environment vars."""
    for candidate in (WORKSPACE_PARENT / ".env", ENGINE_DIR / ".env"):
        if candidate.is_file():
            load_dotenv(dotenv_path=str(candidate), override=False)


load_env_files()


class Settings(BaseSettings):
    model_config = SettingsConfigDict(extra="ignore", case_sensitive=False)

    internal_api_token: str = "local-internal-token"
    backend_url: str = "http://127.0.0.1:8000"
    ai_engine_host: str = "127.0.0.1"
    ai_engine_port: int = 8765
    workspace_root: str = "D:/Xampp/htdocs/ai agent/ai-virtual-office/storage"
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "llama3.2:3b"

    max_concurrent_agents: int = 2
    execution_timeout_seconds: int = 180
    health_cache_seconds: float = 5.0
    health_probe_timeout: float = 2.0
    callback_timeout_seconds: float = 10.0
    callback_retries: int = 2

    allow_cloud: bool = False
    allow_confidential_cloud: bool = False
    router_max_retries: int = 2
    router_retry_backoff: float = 0.25
    circuit_breaker_failures: int = 3
    circuit_breaker_cooldown: float = 60.0

    php_binary: str = "D:/Xampp/php/php.exe"
    log_level: str = "INFO"

    @property
    def workspace_path(self) -> Path:
        return Path(os.path.expanduser(self.workspace_root)).resolve()

    @property
    def backend_base_url(self) -> str:
        return self.backend_url.rstrip("/")

    @property
    def ollama_base(self) -> str:
        return self.ollama_base_url.rstrip("/")


settings = Settings()
