from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List

# --- SCHEMAS UNTUK AUTH / USER ---
class UserBase(BaseModel):
    nama_toko: str = Field(..., min_length=2, max_length=100, examples=["Toko Kue Berkah"])
    email: EmailStr = Field(..., examples=["user@warungsmart.com"])

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, description="Password minimal 6 karakter")

class UserOut(UserBase):
    id: int

    class Config:
        from_attributes = True


# --- SCHEMAS UNTUK PRODUK (PRODUCT) ---
class ProductBase(BaseModel):
    sku: str = Field(..., min_length=3, max_length=50, examples=["KUE-COK-01"])
    nama_produk: str = Field(..., min_length=2, max_length=200, examples=["Kue Kering Cokelat Premium"])
    stok_shopee: int = Field(0, ge=0)
    stok_tokopedia: int = Field(0, ge=0)
    ambang_batas_stok: int = Field(10, ge=0)

class ProductCreate(ProductBase):
    user_id: int

class ProductOut(ProductBase):
    id: int
    user_id: int
    stok_total: int

    class Config:
        from_attributes = True


# --- SCHEMAS UNTUK TRANSAKSI SINKRONISASI STOK (Mencegah Race Condition) ---
class StockSyncRequest(BaseModel):
    sku: str = Field(..., examples=["KUE-COK-01"])
    platform: str = Field(..., description="Menerima opsi 'shopee' atau 'tokopedia'", examples=["shopee"])
    quantity_sold: int = Field(..., ge=1, description="Jumlah barang yang dibeli oleh pelanggan")

    @field_validator("platform")
    @classmethod
    def validate_platform(cls, v: str) -> str:
        platform_lower = v.lower()
        if platform_lower not in ["shopee", "tokopedia"]:
            raise ValueError("Platform wajib bernilai 'shopee' atau 'tokopedia'")
        return platform_lower


class StockSyncResponse(BaseModel):
    status: str = Field("success", examples=["success"])
    message: str = Field(..., examples=["Stok Shopee dikurangi 2. Stok ter-update aman."])
    sku: str
    stok_shopee_terbaru: int
    stok_tokopedia_terbaru: int
    stok_total_terbaru: int
    reorder_warning_active: bool = False


# --- SCHEMAS UNTUK ULASAN & DRAFT BALASAN BANTUAN AI (GEMINI) ---
class ReviewBase(BaseModel):
    nama_pelanggan: str = Field(..., min_length=2, max_length=100, examples=["Budi Santoso"])
    teks_ulasan: str = Field(..., min_length=5, examples=["Rasa sambal koreknya mantap sekali, tolong kemasannya dipertebal."])
    rating: int = Field(..., ge=1, le=5, description="Skala rating 1-5")
    sentimen: str = Field(..., description="Positif, Netral, atau Negatif", examples=["Positif"])
    tag_topik: Optional[str] = Field(None, examples=["Sambal Enak"])

class ReviewCreate(ReviewBase):
    user_id: int

class ReviewOut(ReviewBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True


class AIResponseRequest(BaseModel):
    teks_ulasan: str = Field(..., min_length=5, examples=["Kue hancur lebur di jalan, kurirnya kurang hati-hati!"])
    nama_pelanggan: Optional[str] = Field("Kakak", examples=["Clara"])
    nama_toko: Optional[str] = Field("Toko Kami", examples=["Sambal WarungSmart"])


class AIResponseOut(BaseModel):
    ulasan_asli: str
    balasan_ai_draft: str
    analisis_sentimen_ai: str
    saran_resolusi_operasional: str
    diskon_voucher_code: str
