/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// DB Table Interface for the ERD explorer
export interface DBColumn {
  name: string;
  type: string;
  isPk: boolean;
  isFk: boolean;
  fkTable?: string;
  fkColumn?: string;
  isIndexed: boolean;
  nullable: boolean;
  checkConstraint?: string;
  description: string;
}

export interface DBTable {
  name: string;
  description: string;
  columns: DBColumn[];
}

// Store & Inventory types
export interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  price: number;
  variants: StoreProductVariant[];
}

export interface StoreProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  shopeeStock: number;
  tokopediaStock: number;
  tiktokStock: number;
  stock: number;
  reorderPoint: number;
  priceOverride?: number;
}

export interface StoreMaterial {
  id: string;
  sku: string;
  name: string;
  stock: number;
  unit: string;
  reorderPoint: number;
  deliveryLeadTimeDays: number; // Lead Time (days)
  salesVelocity30d: number;      // Quantity units consumed per day (last 30 days)
  safetyStock: number;           // Safety Stock multiplier or units
}

export interface BillOfMaterialRule {
  id: string;
  variantId: string;
  materialId: string;
  quantityRequired: number; // e.g. 0.05 kg per cookie jar
}

// Order & Items
export type PlatformType = 'shopee' | 'tokopedia' | 'tiktok' | 'whatsapp';

export interface StoreOrder {
  id: string;
  platform: PlatformType;
  externalOrderId: string;
  customerName: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  totalAmount: number;
  createdAt: string;
  items: StoreOrderItem[];
}

export interface StoreOrderItem {
  id: string;
  orderId: string;
  variantId: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
}

// Sentiment & Topics
export interface CustomerReview {
  id: string;
  platform: PlatformType;
  externalReviewId: string;
  customerName: string;
  rating: number; // 1 to 5
  reviewText: string;
  sentiment: 'positive' | 'neutral' | 'negative' | 'unanalyzed';
  confidence: number; // 0.0 to 1.0
  topic: string | null; // Topic / Cluster Category
  analyzedAt?: string;
  createdAt: string;
}

// Simulation states (Multithreading locking and concurrent purchase checks)
export interface SimulationLog {
  timestamp: string;
  origin: string; // e.g. "Thread Shopee", "Thread Tokopedia", "Locks Master"
  message: string;
  type: 'info' | 'success' | 'warn' | 'error';
  sqlQuery?: string;
}

export interface ConcurrentTestResult {
  variantId: string;
  variantName: string;
  initialStock: number;
  finalStock: number;
  ordersProcessed: number;
  successCount: number;
  failCount: number;
  mode: 'naive' | 'pessimistic_lock' | 'atomic_update';
  logs: SimulationLog[];
  isLocked: boolean;
}
