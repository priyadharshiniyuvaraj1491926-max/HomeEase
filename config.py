import os
import secrets
from pathlib import Path

ROOT = Path(__file__).resolve().parent

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY") or secrets.token_hex(32)
    DATABASE = os.environ.get("HOMEEASE_DATABASE", str(ROOT / "instance" / "homeease.sqlite3"))
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"
    SESSION_COOKIE_SECURE = os.environ.get("SESSION_COOKIE_SECURE", "0") == "1"
    PERMANENT_SESSION_LIFETIME = 60 * 60 * 8
    MAX_CONTENT_LENGTH = 64 * 1024
    DEBUG = os.environ.get("FLASK_DEBUG", "0") == "1"
