import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

# Membaca file .env jika ada
load_dotenv()

# Mengambil URL database dari environment variable, default memanfaatkan PostgreSQL lokal/kontainer atau SQLite untuk fallback pengujian
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/warungsmart_db")

# Jika menggunakan SQLite untuk keperluan testing lokal tanpa Docker, aktifkan argumen check_same_thread
connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

# Inisialisasi Engine SQLAlchemy
engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True  # Menghindari error koneksi drop / stale
)

# Membuat SessionLocal untuk pemanggilan DB Session per request (Dependency Injection)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class untuk pendefinisian model-model database
Base = declarative_base()

# Dependency untuk mendapatkan instance session database relasional
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
