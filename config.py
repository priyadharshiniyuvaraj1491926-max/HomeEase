import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "change-this-before-deployment")
    DATABASE = os.environ.get("HOMEEASE_DATABASE", str(ROOT / "instance" / "homeease.sqlite3"))
    DEBUG = os.environ.get("FLASK_DEBUG", "0") == "1"
