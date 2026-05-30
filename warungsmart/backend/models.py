from sqlalchemy import Column, Integer, String, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    nama_toko = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)

    # Relasi satu pengguna memiliki banyak produk dan ulasan
    products = relationship("Product", back_populates="owner", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="owner", cascade="all, delete-orphan")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    sku = Column(String(50), unique=True, index=True, nullable=False)
    nama_produk = Column(String(200), nullable=False)
    stok_shopee = Column(Integer, default=0, nullable=False)
    stok_tokopedia = Column(Integer, default=0, nullable=False)
    stok_total = Column(Integer, default=0, nullable=False)
    ambang_batas_stok = Column(Integer, default=10, nullable=False)  # Reorder point alert

    # Relasi balik ke User
    owner = relationship("User", back_populates="products")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    nama_pelanggan = Column(String(100), nullable=False)
    teks_ulasan = Column(Text, nullable=False)
    rating = Column(Integer, nullable=False)  # Skala 1 - 5
    sentimen = Column(String(20), nullable=False)  # Positif, Netral, Negatif
    tag_topik = Column(String(50), nullable=True)  # Contoh: Kemasan Rusak, Rasa Enak, Pengiriman Lambat

    # Relasi balik ke User
    owner = relationship("User", back_populates="reviews")
