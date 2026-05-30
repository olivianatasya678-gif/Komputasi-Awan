/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DBTable } from '../types';

export const RAW_SQL_POSTGRES = `-- ==========================================
-- WARUNG SMART - OMNICHANNEL INVENTORY SYSTEM
-- DATABASE SCHEMA DESIGN FOR POSTGRESQL (OPTIMIZED)
-- ==========================================

-- 1. STORES & MERCHANTS
CREATE TABLE stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    owner_email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. PRODUCTS (Centralized)
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    base_price NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. PRODUCT VARIANTS (With check constraint for inventory)
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    stock INT NOT NULL DEFAULT 0 CONSTRAINT chk_variant_stock CHECK (stock >= 0),
    reorder_point INT NOT NULL DEFAULT 5,
    price_override NUMERIC(15, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. MATERIALS (Raw ingredients for physical products)
CREATE TABLE materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    sku VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    stock NUMERIC(12, 3) NOT NULL DEFAULT 0.000 CONSTRAINT chk_material_stock CHECK (stock >= 0.000),
    unit VARCHAR(20) NOT NULL, -- e.g., 'kg', 'pcs', 'ml'
    reorder_point NUMERIC(12, 3) NOT NULL DEFAULT 1.000,
    delivery_lead_time_days INT NOT NULL DEFAULT 3 CONSTRAINT chk_lead_time CHECK (delivery_lead_time_days > 0),
    sales_velocity_30d NUMERIC(12, 3) NOT NULL DEFAULT 0.000, -- dynamic burn rate
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. BILL OF MATERIALS (BOM Linkage)
CREATE TABLE bill_of_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    material_id UUID NOT NULL REFERENCES materials(id) ON DELETE RESTRICT,
    quantity_required NUMERIC(12, 3) NOT NULL CHECK (quantity_required > 0.000),
    CONSTRAINT uq_variant_material UNIQUE(variant_id, material_id)
);

-- 6. ORDERS (Omnichannel master table)
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL, -- 'shopee', 'tokopedia', 'tiktok', 'whatsapp'
    external_order_id VARCHAR(100) NOT NULL, -- original order state ID from platform
    customer_name VARCHAR(150) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'cancelled'
    total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_platform_order UNIQUE(platform, external_order_id)
);

-- 7. ORDER DETAILS (Items ordered)
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(15, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 8. CUSTOMER REVIEWS
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL, -- 'shopee', 'tokopedia', 'tiktok', 'whatsapp'
    external_review_id VARCHAR(100),
    customer_name VARCHAR(150) NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text TEXT NOT NULL,
    sentiment VARCHAR(20) NOT NULL DEFAULT 'unanalyzed', -- 'positive', 'neutral', 'negative'
    confidence NUMERIC(4, 3) NOT NULL DEFAULT 0.000,
    topic VARCHAR(100), -- Clustered topic: 'kemasan', 'pengiriman', 'rasa', etc.
    analyzed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- ==========================================
-- INDEX OPTIMIZATIONS FOR CONCURRENCY & REPORTING
-- ==========================================

-- Fast retrieval of variant stock lockouts (locking row level)
CREATE INDEX idx_variants_sku ON product_variants(sku);
CREATE INDEX idx_products_sku ON products(sku);

-- Optimize ingredients lookup for automatic stock reduction based on variant sale
CREATE INDEX idx_bom_variant_match ON bill_of_materials(variant_id);

-- Optimize order processing check and tracking updates
CREATE INDEX idx_order_platform_lookup ON orders(platform, status);
CREATE INDEX idx_order_items_variant ON order_items(variant_id);

-- Optimize analytics and review NLP processing pipelines
CREATE INDEX idx_reviews_unprocessed ON reviews(store_id, sentiment) WHERE sentiment = 'unanalyzed';
CREATE INDEX idx_reviews_sentiment ON reviews(sentiment);
CREATE INDEX idx_reviews_topic ON reviews(topic);
`;

export const DATABASE_SCHEMA_ENTITIES: DBTable[] = [
  {
    name: 'stores',
    description: 'Menyimpan identitas toko UMKM yang terafiliasi dengan akun WarungSmart.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isFk: false, isIndexed: true, nullable: false, description: 'ID Utama Toko (Primary Key)' },
      { name: 'name', type: 'VARCHAR(150)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Nama Toko (e.g., Warung Kopi Berkah)' },
      { name: 'owner_email', type: 'VARCHAR(255)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Email pemilik untuk verifikasi alert/notifikasi' },
      { name: 'created_at', type: 'TIMESTAMP', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Tanggal bergabung toko' }
    ]
  },
  {
    name: 'products',
    description: 'Representasi produk terpusat sebelum didefinisikan ke dalam variasi detil.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isFk: false, isIndexed: true, nullable: false, description: 'ID Utama Produk' },
      { name: 'store_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'stores', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Menghubungkan produk dengan toko pemilik' },
      { name: 'sku', type: 'VARCHAR(100)', isPk: false, isFk: false, isIndexed: true, nullable: false, description: 'Stock Keeping Unit Master (Unique)' },
      { name: 'name', type: 'VARCHAR(255)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Nama induk produk (e.g. Kue Kering Cokelat)' },
      { name: 'base_price', type: 'NUMERIC(15,2)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Harga acuan dasar sebelum kena markup platform' },
      { name: 'created_at', type: 'TIMESTAMP', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Waktu pembuatan rekam data' }
    ]
  },
  {
    name: 'product_variants',
    description: 'Varian produk spesifik yang memiliki SKU individual dan dipantau stok fisiknya secara real-time.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isFk: false, isIndexed: true, nullable: false, description: 'ID Utama Varian' },
      { name: 'product_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'products', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Menghubungkan varian dengan produk induk' },
      { name: 'sku', type: 'VARCHAR(100)', isPk: false, isFk: false, isIndexed: true, nullable: false, description: 'SKU spesifik varian (Unique) - Kunci integrasi omnichannel' },
      { name: 'name', type: 'VARCHAR(150)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Nama Varian (e.g. Ukuran 250gr, Rasa Vanilla)' },
      { name: 'stock', type: 'INT', isPk: false, isFk: false, isIndexed: false, nullable: false, checkConstraint: 'CHECK (stock >= 0)', description: 'Stok fisik terpusat yang tersedia. Tidak boleh negatif untuk menghindari oversell.' },
      { name: 'reorder_point', type: 'INT', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Batas minimum peringatan reorder stok' },
      { name: 'price_override', type: 'NUMERIC(15,2)', isPk: false, isFk: false, isIndexed: false, nullable: true, description: 'Harga khusus varian jika terdapat perbedaan harga dengan produk induk' }
    ]
  },
  {
    name: 'materials',
    description: 'Daftar bahan baku penunjang produksi produk. Pengurangan bahan baku dihitung via Bill of Materials (BOM).',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isFk: false, isIndexed: true, nullable: false, description: 'ID Utama Bahan Baku' },
      { name: 'store_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'stores', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Menghubungkan bahan baku dengan toko' },
      { name: 'sku', type: 'VARCHAR(100)', isPk: false, isFk: false, isIndexed: true, nullable: false, description: 'SKU Bahan Baku (Unique)' },
      { name: 'name', type: 'VARCHAR(150)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Nama Bahan Baku (e.g., Gula Pasir, Plastik OPP)' },
      { name: 'stock', type: 'NUMERIC(12,3)', isPk: false, isFk: false, isIndexed: false, nullable: false, checkConstraint: 'CHECK (stock >= 0)', description: 'Jumlah stok bahan baku saat ini (tersedia desimal)' },
      { name: 'unit', type: 'VARCHAR(20)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Satuan unit (kg, g, pcs, liter, ml)' },
      { name: 'reorder_point', type: 'NUMERIC(12,3)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Ambang batas reorder aman hasil analisis kecepatan penjualan' },
      { name: 'delivery_lead_time_days', type: 'INT', isPk: false, isFk: false, isIndexed: false, nullable: false, checkConstraint: 'CHECK (days > 0)', description: 'Jumlah hari pengiriman dari penyuplai ke gudang toko' },
      { name: 'sales_velocity_30d', type: 'NUMERIC(12,3)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Rata-rata penggunaan harian (daily burn rate) dalam 30 hari terakhir' }
    ]
  },
  {
    name: 'bill_of_materials',
    description: 'Daftar resep yang menghubungkan varian produk dengan jumlah bahan baku yang dikonsumsi.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isFk: false, isIndexed: true, nullable: false, description: 'ID Utama Aturan BOM' },
      { name: 'variant_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'product_variants', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Koneksi ke varian produk' },
      { name: 'material_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'materials', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Koneksi ke bahan baku terpilih' },
      { name: 'quantity_required', type: 'NUMERIC(12,3)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Jumlah bahan baku yang berkurang untuk setiap 1 unit penjualan varian produk' }
    ]
  },
  {
    name: 'orders',
    description: 'Menyimpan riwayat transaksi penjualan terintegrasi dari berbagai marketplace / platform.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isFk: false, isIndexed: true, nullable: false, description: 'ID Penjualan Internal WarungSmart' },
      { name: 'store_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'stores', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Asosiasi toko' },
      { name: 'platform', type: 'VARCHAR(50)', isPk: false, isFk: false, isIndexed: true, nullable: false, description: 'Platform Asal: shopee, tokopedia, tiktok, atau whatsapp' },
      { name: 'external_order_id', type: 'VARCHAR(100)', isPk: false, isFk: false, isIndexed: true, nullable: false, description: 'Nomor invoice transaksi asli di luar platform' },
      { name: 'customer_name', type: 'VARCHAR(150)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Nama pelanggan demi kemudahan tracking logistik' },
      { name: 'status', type: 'VARCHAR(50)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Status pesanan: pending, processing, completed, cancelled' },
      { name: 'total_amount', type: 'NUMERIC(15,2)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Total pengeluaran nominal bersih invoice' },
      { name: 'created_at', type: 'TIMESTAMP', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Waktu diterbitkannya pesanan dari platform asal' }
    ]
  },
  {
    name: 'order_items',
    description: 'Detil item-item varian produk yang terjual dalam satu kesatuan nomor invoice pesanan.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isFk: false, isIndexed: true, nullable: false, description: 'ID Detil Transaksi' },
      { name: 'order_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'orders', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Mengerucut ke nomor invoice pesanan' },
      { name: 'variant_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'product_variants', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Isi varian produk yang terjual' },
      { name: 'quantity', type: 'INT', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Banyaknya kuantitas barang terpesan' },
      { name: 'unit_price', type: 'NUMERIC(15,2)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Harga per 1 item varian produk pada saat transaksi' }
    ]
  },
  {
    name: 'reviews',
    description: 'Integrasi kumpulan ulasan pelanggan multi-platform demi diukur sentimen dan pengelompokan topiknya.',
    columns: [
      { name: 'id', type: 'UUID', isPk: true, isFk: false, isIndexed: true, nullable: false, description: 'ID Utama Ulasan' },
      { name: 'store_id', type: 'UUID', isPk: false, isFk: true, fkTable: 'stores', fkColumn: 'id', isIndexed: true, nullable: false, description: 'Koneksi ke profil UMKM' },
      { name: 'platform', type: 'VARCHAR(50)', isPk: false, isFk: false, isIndexed: true, nullable: false, description: 'Asal ulasan: shopee, tokopedia, tiktok, atau whatsapp' },
      { name: 'external_review_id', type: 'VARCHAR(100)', isPk: false, isFk: false, isIndexed: false, nullable: true, description: 'ID ulasan di marketplace asal' },
      { name: 'customer_name', type: 'VARCHAR(150)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Nama pembeli pengunggah ulasan' },
      { name: 'rating', type: 'INT', isPk: false, isFk: false, isIndexed: false, nullable: false, checkConstraint: 'CHECK (rating BETWEEN 1 AND 5)', description: 'Rating skor ulasan bintang 1 s.d 5' },
      { name: 'review_text', type: 'TEXT', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Isi umpan balik tekstual dalam Bahasa Indonesia' },
      { name: 'sentiment', type: 'VARCHAR(20)', isPk: false, isFk: false, isIndexed: true, nullable: false, description: 'Hasil NLP: positive, neutral, atau negative' },
      { name: 'confidence', type: 'NUMERIC(4,3)', isPk: false, isFk: false, isIndexed: false, nullable: false, description: 'Score tingkat akurasi sentiment klasifikasi (0.000 s.d 1.000)' },
      { name: 'topic', type: 'VARCHAR(100)', isPk: false, isFk: false, isIndexed: true, nullable: true, description: 'Topik hasil klastering: Kemasan, Pengiriman, Rasa, Sesuai, Layanan' }
    ]
  }
];
