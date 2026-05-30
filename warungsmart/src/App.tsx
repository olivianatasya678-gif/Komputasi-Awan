/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Database, 
  MessageSquare, 
  LayoutDashboard, 
  ShieldAlert, 
  Store, 
  Sparkles, 
  Calendar, 
  Clock, 
  User, 
  HelpCircle,
  RefreshCw,
  Package,
  Search,
  Bell,
  ShoppingBag,
  Smartphone,
  ArrowRight,
  ChevronRight,
  Star,
  Sliders,
  Plus,
  Play,
  Send,
  ExternalLink
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import LockingSimulator from './components/LockingSimulator';
import SentimentTracker from './components/SentimentTracker';
import DBVisualizer from './components/DBVisualizer';
import Auth, { UserProfile } from './components/Auth';
import UserProfilePanel from './components/UserProfilePanel';
import FeaturesCatalog from './components/FeaturesCatalog';
import ResultModal, { ModalContent } from './components/ResultModal';
import InventoryManager from './components/InventoryManager';
import { CustomerReview, StoreOrder, StoreMaterial, StoreProduct, PlatformType } from './types';

// ==========================================
// INITIAL BASELINE DEMO DATA
// ==========================================
const INITIAL_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-1',
    sku: 'CK-COOKIE',
    name: 'Kue Kering Cokelat Premium',
    price: 45000,
    variants: [
      { 
        id: 'var-1a', 
        productId: 'prod-1', 
        sku: 'CK-COOKIE-250', 
        name: 'Original 250gr', 
        shopeeStock: 5, 
        tokopediaStock: 4, 
        tiktokStock: 3, 
        stock: 12, 
        reorderPoint: 5 
      },
      { 
        id: 'var-1b', 
        productId: 'prod-1', 
        sku: 'CK-COOKIE-500', 
        name: 'Family Size 500gr', 
        shopeeStock: 2, 
        tokopediaStock: 2, 
        tiktokStock: 2, 
        stock: 6, 
        reorderPoint: 3 
      }
    ]
  },
  {
    id: 'prod-2',
    sku: 'MK-SPICY',
    name: 'Makaroni Pedas Daun Jeruk',
    price: 15000,
    variants: [
      { 
        id: 'var-2', 
        productId: 'prod-2', 
        sku: 'MK-SPICY-150', 
        name: 'Pouch 150gr', 
        shopeeStock: 10, 
        tokopediaStock: 10, 
        tiktokStock: 5, 
        stock: 25, 
        reorderPoint: 8 
      }
    ]
  }
];

// Raw materials / ingredients representing actual warehouse storage
const INITIAL_MATERIALS: StoreMaterial[] = [
  {
    id: 'mat-1',
    sku: 'RAW-CHOCO-KW',
    name: 'Bubuk Cokelat Impor Premium',
    stock: 4.800, // kg
    unit: 'kg',
    reorderPoint: 6.000, // under ROP to trigger alerts on boot!
    deliveryLeadTimeDays: 4,
    salesVelocity30d: 1.250, // consumes 1.25 kg daily
    safetyStock: 1.875
  },
  {
    id: 'mat-2',
    sku: 'PKG-BOX-C1',
    name: 'Karton Pengemas Craft Jar',
    stock: 22, // pcs
    unit: 'pcs',
    reorderPoint: 15,
    deliveryLeadTimeDays: 2,
    salesVelocity30d: 4.5, // units per day
    safetyStock: 4.5
  },
  {
    id: 'mat-3',
    sku: 'RAW-CHILI-09',
    name: 'Cabai Bubuk Halus Giling',
    stock: 15.400, // kg
    unit: 'kg',
    reorderPoint: 5.000,
    deliveryLeadTimeDays: 3,
    salesVelocity30d: 1.100,
    safetyStock: 2.200
  }
];

// Linkages (e.g. 1 unit of CK-COOKIE-250 consumes 0.05 kg of cocoa powder and 1 packing box)
const BOM_RULES = [
  { variantId: 'var-1a', materialId: 'mat-1', qty: 0.05 }, // 50g cocoa powder
  { variantId: 'var-1a', materialId: 'mat-2', qty: 1 },    // 1 box jar
  { variantId: 'var-1b', materialId: 'mat-1', qty: 0.10 }, // 100g cocoa powder
  { variantId: 'var-1b', materialId: 'mat-2', qty: 1 },    // 1 box jar
  { variantId: 'var-2', materialId: 'mat-3', qty: 0.02 }   // 20g chili powder
];

const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    platform: 'shopee',
    externalReviewId: 'REV-9871',
    customerName: 'Yuni Astuti',
    rating: 2,
    reviewText: 'Kue keringnya sebenernya enak renyah cokelatnya mantap, tapi kurirnya payah banget. Pas nyampe toplesnya pecah karena dibanting kurir, tolong lapisi bubble wrap lebih kokoh gan.',
    sentiment: 'negative',
    confidence: 0.96,
    topic: 'Kemasan Rusak',
    createdAt: '2026-05-24T10:30:00Z'
  },
  {
    id: 'rev-2',
    platform: 'tokopedia',
    externalReviewId: 'REV-1124',
    customerName: 'Ahmad Fauzi',
    rating: 5,
    reviewText: 'Pengemasan super duper aman pake bubble warp tebel. Rasa makaroninya gurih renyah pas ga terlalu berminyak daun jeruknya kerasa banget harum. Mantap recommended seller pokoknya luv bgt!',
    sentiment: 'positive',
    confidence: 0.99,
    topic: 'Sesuai Deskripsi',
    createdAt: '2026-05-25T14:15:00Z'
  },
  {
    id: 'rev-3',
    platform: 'tiktok',
    externalReviewId: 'REV-5421',
    customerName: 'Siti Rahma',
    rating: 1,
    reviewText: 'Pengirimannya lama banget gilaa seminggu lebih baru nyampe garut, respon cs di wa juga slow rsepon nanya resi doang dicuekin huuft.',
    sentiment: 'negative',
    confidence: 0.98,
    topic: 'Pengiriman Lambat',
    createdAt: '2026-05-26T09:44:00Z'
  },
  {
    id: 'rev-4',
    platform: 'whatsapp',
    externalReviewId: 'REV-3341',
    customerName: 'Randi Kusuma',
    rating: 4,
    reviewText: 'Kue cokelatnya lembut banget beneran lumer di mulut kerasa cokelat mahal, adminnya juga bantu konfirmasi alamat cepet ramah.',
    sentiment: 'positive',
    confidence: 0.94,
    topic: 'Layanan Ramah',
    createdAt: '2526-05-27T18:00:00Z'
  }
];

const INITIAL_ORDERS: StoreOrder[] = [
  {
    id: 'ord-101',
    platform: 'shopee',
    externalOrderId: 'SP-2241980',
    customerName: 'Novi Indah',
    status: 'completed',
    totalAmount: 90000,
    createdAt: '2026-05-27T10:00:00Z',
    items: [
      { id: 'item-1', orderId: 'ord-101', variantId: 'var-1a', variantName: 'Cookie Ori 250gr', quantity: 2, unitPrice: 45000 }
    ]
  },
  {
    id: 'ord-102',
    platform: 'tokopedia',
    externalOrderId: 'TP-4412903',
    customerName: 'Wawan Setyawan',
    status: 'completed',
    totalAmount: 45000,
    createdAt: '2026-05-27T13:40:00Z',
    items: [
      { id: 'item-2', orderId: 'ord-102', variantId: 'var-2', variantName: 'Makaroni Pouch 150gr', quantity: 3, unitPrice: 15000 }
    ]
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'features' | 'dashboard' | 'inventory' | 'concurrency' | 'sentiment' | 'db' | 'account'>('features');
  
  // Auth state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Result pop-up modal state
  const [modal, setModal] = useState<ModalContent>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  // App state
  const [products, setProducts] = useState<StoreProduct[]>(INITIAL_PRODUCTS);
  const [materials, setMaterials] = useState<StoreMaterial[]>(INITIAL_MATERIALS);
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [orders, setOrders] = useState<StoreOrder[]>(INITIAL_ORDERS);
  const [alertNotification, setAlertNotification] = useState<string | null>(null);

  // Add review from SentimentTracker live results
  const addReview = (newReview: CustomerReview) => {
    setReviews(prev => [newReview, ...prev]);
    showToast(`Ulasan baru dari ${newReview.customerName} berhasil disimpan & dianalisis!`);
  };

  const showModal = (
    title: string, 
    message: string, 
    type: 'success' | 'info' | 'error' | 'sentiment_result' | 'concurrency_result', 
    extraData?: any
  ) => {
    setModal({
      isOpen: true,
      title,
      message,
      type,
      extraData
    });
  };

  const closeModal = () => {
    setModal(prev => ({ ...prev, isOpen: false }));
  };

  const showToast = (message: string) => {
    setAlertNotification(message);
    setTimeout(() => {
      setAlertNotification(null);
    }, 4500);
  };

  // Simulate dynamic Omnichannel purchase
  // Buying a product will deduct product variant stock and AUTOMATICALLY deduct raw materials via BOM!
  const triggerMockOrder = () => {
    // Select random platform
    const platforms: PlatformType[] = ['shopee', 'tokopedia', 'tiktok', 'whatsapp'];
    const selectedPlatform = platforms[Math.floor(Math.random() * platforms.length)];

    // Select random product variant
    const randomProductIx = Math.floor(Math.random() * products.length);
    const prod = products[randomProductIx];
    const randomVariantIx = Math.floor(Math.random() * prod.variants.length);
    const variant = prod.variants[randomVariantIx];

    const orderQty = Math.floor(Math.random() * 2) + 1; // buy 1-2 pcs
    const orderItemPrice = prod.price;

    // 1. Deduct Product variant stock (guarantees >= 0 constraints check)
    if (variant.stock < orderQty) {
      showToast(`⚠️ Gagal memproses pesanan otomatis. Stok varian ${variant.name} di pusat tidak mencukupi! (Sisa: ${variant.stock})`);
      return;
    }

    const updatedProducts = products.map(p => {
      if (p.id === prod.id) {
        return {
          ...p,
          variants: p.variants.map(v => {
            if (v.id === variant.id) {
              let nextShopee = v.shopeeStock;
              let nextTokopedia = v.tokopediaStock;
              let nextTiktok = v.tiktokStock;
              
              if (selectedPlatform === 'shopee') {
                nextShopee = Math.max(0, v.shopeeStock - orderQty);
              } else if (selectedPlatform === 'tokopedia') {
                nextTokopedia = Math.max(0, v.tokopediaStock - orderQty);
              } else if (selectedPlatform === 'tiktok') {
                nextTiktok = Math.max(0, v.tiktokStock - orderQty);
              } else {
                if (nextShopee >= orderQty) nextShopee -= orderQty;
                else if (nextTokopedia >= orderQty) nextTokopedia -= orderQty;
                else if (nextTiktok >= orderQty) nextTiktok -= orderQty;
              }
              const totalStock = nextShopee + nextTokopedia + nextTiktok;
              return { 
                ...v, 
                shopeeStock: nextShopee, 
                tokopediaStock: nextTokopedia, 
                tiktokStock: nextTiktok, 
                stock: totalStock 
              };
            }
            return v;
          })
        };
      }
      return p;
    });

    // 2. Locate Bill of Materials (BOM) linked recipe and deduct raw materials
    const affectedBoms = BOM_RULES.filter(b => b.variantId === variant.id);
    let stockoutPrevented = false;

    // Pre-verify material stocks
    affectedBoms.forEach(rule => {
      const material = materials.find(m => m.id === rule.materialId);
      if (material && material.stock < (rule.qty * orderQty)) {
        stockoutPrevented = true;
      }
    });

    if (stockoutPrevented) {
      showToast(`⚠️ [BOM BLOCK] Pembelian dari ${selectedPlatform.toUpperCase()} ditolak! Salah satu bahan baku utama Anda di dapur berada di ranah kritis (di bawah batas toleransi produksi).`);
      return;
    }

    // Deduct materials safely
    const updatedMaterials = materials.map(mat => {
      const activeBomRule = affectedBoms.find(b => b.materialId === mat.id);
      if (activeBomRule) {
        const afterStock = Math.max(0, Number((mat.stock - (activeBomRule.qty * orderQty)).toFixed(3)));
        return { ...mat, stock: afterStock };
      }
      return mat;
    });

    // 3. Complete and log invoice order
    const mockOrderNames = ['Aris Rahman', 'Kiki Amanda', 'Vicky Prasetyo', 'Lia Sasmita', 'Deni Raharjo'];
    const customer = mockOrderNames[Math.floor(Math.random() * mockOrderNames.length)];
    const billingCode = Math.floor(1000000 + Math.random() * 9000000);
    const extInvoiceCode = selectedPlatform === 'shopee' ? `SP-${billingCode}` : selectedPlatform === 'tokopedia' ? `TP-${billingCode}` : selectedPlatform === 'tiktok' ? `TK-${billingCode}` : `WA-${billingCode}`;

    const newOrder: StoreOrder = {
      id: Math.random().toString(36).substring(2, 9),
      platform: selectedPlatform,
      externalOrderId: extInvoiceCode,
      customerName: customer,
      status: 'completed',
      totalAmount: orderItemPrice * orderQty,
      createdAt: new Date().toISOString(),
      items: [
        {
          id: `item-${Math.random()}`,
          orderId: `ord-${billingCode}`,
          variantId: variant.id,
          variantName: `${prod.name} - ${variant.name}`,
          quantity: orderQty,
          unitPrice: orderItemPrice
        }
      ]
    };

    setProducts(updatedProducts);
    setMaterials(updatedMaterials);
    setOrders(prev => [newOrder, ...prev]);

    // Check if any materials became critical just now
    let warningMsg = '';
    updatedMaterials.forEach(m => {
      if (m.stock <= m.reorderPoint) {
        warningMsg += ` \\n● Sisa bahan baku [${m.name}] menipis (${m.stock} ${m.unit}) di bawah batas aman ROP!`;
      }
    });

    showToast(`🛒 Omset BARU! ${customer} order ${orderQty} pcs ${prod.name} (${variant.name}) via ${selectedPlatform.toUpperCase()}.${warningMsg}`);
  };

  const handleReset = () => {
    setProducts(INITIAL_PRODUCTS);
    setMaterials(INITIAL_MATERIALS);
    setReviews(INITIAL_REVIEWS);
    setOrders(INITIAL_ORDERS);
    showToast('Seluruh rekam data sistem berhasil dikembalikan ke sirkulasi standar (reset toko).');
  };

  // State for the custom checkout simulation widget
  const [customOrderSku, setCustomOrderSku] = useState<string>('CK-COOKIE-250');
  const [customOrderPlatform, setCustomOrderPlatform] = useState<PlatformType>('shopee');
  const [customOrderQty, setCustomOrderQty] = useState<number>(1);

  const triggerCustomOrder = (variantSku: string, platform: PlatformType, qty: number) => {
    // Find variant and its parent product
    let selectedProd: StoreProduct | null = null;
    let selectedVariant: any = null;
    
    products.forEach(p => {
      const found = p.variants.find(v => v.sku === variantSku);
      if (found) {
        selectedProd = p;
        selectedVariant = found;
      }
    });

    if (!selectedProd || !selectedVariant) {
      showToast('⚠️ Gagal: SKU tidak valid.');
      return;
    }

    if (selectedVariant.stock < qty) {
      showToast(`⚠️ Gagal memproses: Sisa stok fisik di pusat tidak mencukupi untuk ${selectedVariant.name}! (Sisa: ${selectedVariant.stock})`);
      return;
    }

    // Process update safely
    const updatedProducts = products.map(p => {
      if (p.id === selectedProd!.id) {
        return {
          ...p,
          variants: p.variants.map(v => {
            if (v.id === selectedVariant!.id) {
              let nextShopee = v.shopeeStock;
              let nextTokopedia = v.tokopediaStock;
              let nextTiktok = v.tiktokStock;
              
              if (platform === 'shopee') {
                nextShopee = Math.max(0, v.shopeeStock - qty);
              } else if (platform === 'tokopedia') {
                nextTokopedia = Math.max(0, v.tokopediaStock - qty);
              } else if (platform === 'tiktok') {
                nextTiktok = Math.max(0, v.tiktokStock - qty);
              } else {
                if (nextShopee >= qty) nextShopee -= qty;
                else if (nextTokopedia >= qty) nextTokopedia -= qty;
                else if (nextTiktok >= qty) nextTiktok -= qty;
              }
              const totalStock = nextShopee + nextTokopedia + nextTiktok;
              return { 
                ...v, 
                shopeeStock: nextShopee, 
                tokopediaStock: nextTokopedia, 
                tiktokStock: nextTiktok, 
                stock: totalStock 
              };
            }
            return v;
          })
        };
      }
      return p;
    });

    // BOM checks
    const affectedBoms = BOM_RULES.filter(b => b.variantId === selectedVariant!.id);
    let stockoutPrevented = false;

    affectedBoms.forEach(rule => {
      const material = materials.find(m => m.id === rule.materialId);
      if (material && material.stock < (rule.qty * qty)) {
        stockoutPrevented = true;
      }
    });

    if (stockoutPrevented) {
      showToast(`⚠️ [BOM BLOCK] Penjualan ditolak! Salah satu bahan baku utama di gudang Anda berada di bawah batas kritis produksi.`);
      return;
    }

    // Deduct materials safely
    const updatedMaterials = materials.map(mat => {
      const activeBomRule = affectedBoms.find(b => b.materialId === mat.id);
      if (activeBomRule) {
        const afterStock = Math.max(0, Number((mat.stock - (activeBomRule.qty * qty)).toFixed(3)));
        return { ...mat, stock: afterStock };
      }
      return mat;
    });

    const billingCode = Math.floor(1000000 + Math.random() * 9000000);
    const extInvoiceCode = platform === 'shopee' ? `SP-${billingCode}` : platform === 'tokopedia' ? `TP-${billingCode}` : platform === 'tiktok' ? `TK-${billingCode}` : `WA-${billingCode}`;

    const newOrder: StoreOrder = {
      id: Math.random().toString(36).substring(2, 9),
      platform: platform,
      externalOrderId: extInvoiceCode,
      customerName: 'Demo Live User',
      status: 'completed',
      totalAmount: selectedProd!.price * qty,
      createdAt: new Date().toISOString(),
      items: [
        {
          id: `item-${Math.random()}`,
          orderId: `ord-${billingCode}`,
          variantId: selectedVariant!.id,
          variantName: `${selectedProd!.name} - ${selectedVariant!.name}`,
          quantity: qty,
          unitPrice: selectedProd!.price
        }
      ]
    };

    setProducts(updatedProducts);
    setMaterials(updatedMaterials);
    setOrders(prev => [newOrder, ...prev]);

    let warningMsg = '';
    updatedMaterials.forEach(m => {
      if (m.stock <= m.reorderPoint) {
        warningMsg += ` \n● Sisa bahan baku [${m.name}] menipis (${m.stock} ${m.unit}) di bawah batas aman ROP!`;
      }
    });

    showToast(`🛒 Transaksi BERHASIL! Order ${qty} pcs ${selectedVariant.name} via ${platform.toUpperCase()} diproses secara realtime.${warningMsg}`);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#070913] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Colorful background workspace wallpaper */}
        <div className="absolute top-[-10%] left-[-10%] w-[80vw] h-[80vw] rounded-full bg-gradient-to-tr from-[#9333ea]/15 via-[#ec4899]/10 to-transparent blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[70vw] h-[70vw] rounded-full bg-gradient-to-bl from-[#06b6d4]/15 via-[#14b8a6]/15 to-transparent blur-[130px] pointer-events-none animate-pulse duration-[6000ms]" />
        
        {/* Subtle modern cybergrid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />
        
        <div className="z-10 w-full max-w-md bg-[#0e111e]/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-2 shadow-2xl relative">
          <div className="text-center pt-8 pb-4">
            <div className="w-14 h-14 bg-teal-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-teal-500/20 mb-3 rotate-[-4deg]">
              <Store className="w-8 h-8 text-neutral-950" />
            </div>
            <h1 className="text-2xl font-black font-display tracking-tight text-white uppercase">
              TOKOSMILE<span className="text-teal-400 font-bold ml-0.5 font-mono text-xs">smart</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
              Omnichannel inventory centralized stock auto-deductions platform.
            </p>
          </div>
          
          <Auth onLoginSuccess={(user) => {
            setCurrentUser(user);
            showToast(`Selamat datang kembali, ${user.name}! Sesi sinkron telah aktif untuk ${user.storeName}.`);
          }} />
        </div>
      </div>
    );
  }

  // Get active product variants list for custom checker lists
  const allVariantsList = products.flatMap(p => 
    p.variants.map(v => ({
      sku: v.sku,
      title: `${p.name} - ${v.name}`
    }))
  );

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-neutral-950 antialiased relative overflow-hidden">
      
      {/* BACKGROUND WALLPAPER: Dynamic neon mesh bubbles & grids for deep colourful ambient glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[70vw] h-[70vw] rounded-full bg-gradient-to-tr from-[#9333ea]/15 via-[#ec4899]/10 to-transparent blur-[140px] pointer-events-none" />
      <div className="absolute top-[25%] right-[-20%] w-[60vw] h-[60vw] rounded-full bg-gradient-to-bl from-[#14b8a6]/15 via-[#6366f1]/10 to-transparent blur-[130px] pointer-events-none animate-pulse duration-[8000ms]" />
      <div className="absolute bottom-[-15%] left-[5%] w-[65vw] h-[65vw] rounded-full bg-gradient-to-tr from-[#06b6d4]/15 via-[#a855f7]/15 to-transparent blur-[150px] pointer-events-none" />
      <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[40vw] bg-[#ec4899]/5 blur-[180px] pointer-events-none rounded-full" />
      
      {/* Subtle modern cybergrid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25 pointer-events-none" />

      {/* 1. APP TOP BAR GREETINGS - TOKOSMILE STYLE */}
      <div className="bg-[#101221] text-slate-400 text-[11px] py-2 px-4 border-b border-[#202336] relative z-10 select-none">
        <div className="max-w-7xl mx-auto flex justify-between items-center sm:px-6 lg:px-8">
          <span className="flex items-center gap-1 font-medium hover:text-white transition">
            <Smartphone className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            Download Tokosmile mobile app now
          </span>
          <div className="flex gap-4 font-semibold text-slate-400">
            <span className="hover:text-white cursor-pointer transition">Promo</span>
            <span className="hover:text-white cursor-pointer transition">Tokosmile News</span>
            <span className="hover:text-white cursor-pointer transition">Help & Center</span>
            <span className="hover:text-white cursor-pointer transition">Language</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER NAVIGATION - TOKOSMILE STYLE */}
      <header className="bg-[#0b0c15]/95 backdrop-blur-md border-b border-[#1c1e2f] text-white sticky top-0 z-50 shadow-md py-4 transition-all relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-4">
          
          {/* Logo & Delivering details */}
          <div className="flex items-center justify-between w-full lg:w-auto gap-5 shrink-0">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('features')}>
              <div className="w-10 h-10 bg-gradient-to-tr from-teal-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20 rotate-[-3deg] hover:rotate-0 transition-transform">
                <Store className="w-5.5 h-0.5 w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-white uppercase font-display leading-tight flex items-center">
                  TOKOSMILE<span className="text-teal-400 font-mono text-[10px] lowercase ml-0.5 bg-teal-500/20 border border-teal-500/30 px-1 rounded uppercase">smart</span>
                </h1>
                <p className="text-[9px] text-[#5d638c] font-bold tracking-wider uppercase">OMNICHANNEL PORTAL</p>
              </div>
            </div>

            {/* Deliver To */}
            <div className="hidden sm:flex flex-col text-slate-400 border-l border-[#1d2035] pl-4">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black">Deliver to</span>
              <span className="text-xs text-slate-200 font-semibold flex items-center gap-1">
                Semarang, Indonesia
              </span>
            </div>
          </div>

          {/* Middle Search Bar with category dropdown label */}
          <div className="flex-1 max-w-2xl w-full flex items-center bg-[#151726] border border-[#25283f] rounded-xl overflow-hidden shadow-inner h-11">
            <div className="hidden sm:flex items-center px-4 text-xs font-bold text-slate-400 border-r border-[#22253a] bg-[#111321] shrink-0 h-full select-none cursor-pointer hover:text-teal-400 transition">
              <span>All Category</span>
            </div>
            <input 
              type="text" 
              placeholder="Search product formulas, orders, logs, SKU..." 
              className="px-4 py-2 bg-transparent text-slate-200 placeholder-slate-500 text-xs w-full focus:outline-none focus:placeholder-slate-400"
              onChange={(e) => {
                // Allows dynamic searching inside our SKU base as an authentic touch
                const searchVal = e.target.value.toLowerCase();
                if (searchVal && activeTab !== 'inventory') {
                  setActiveTab('inventory');
                }
              }}
            />
            <button className="bg-teal-500 hover:bg-teal-400 text-slate-950 p-2.5 h-full w-12 flex items-center justify-center cursor-pointer transition shrink-0 font-black">
              <Search className="w-4 h-4" />
            </button>
          </div>

          {/* Topbar Right Actions Info indicators */}
          <div className="flex items-center justify-between sm:justify-end w-full lg:w-auto gap-5 text-sm text-slate-300">
            
            {/* Custom info triggers */}
            <div className="flex items-center gap-4">
              {/* Basket with active orders count */}
              <div 
                className="relative group cursor-pointer p-1.5 hover:bg-[#1a1c2e] rounded-lg transition text-slate-350 hover:text-white" 
                title="Histori Transaksi Terkini"
                onClick={() => setActiveTab('dashboard')}
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center p-1 font-mono border border-[#090b16]">
                  {orders.length}
                </span>
              </div>

              {/* Alerts bell showing material safety warning */}
              <div 
                className="relative group cursor-pointer p-1.5 hover:bg-[#1a1c2e] rounded-lg transition text-slate-350 hover:text-white"
                title="Peringatan Limit Bahan Baku ROP"
                onClick={() => setActiveTab('inventory')}
              >
                <Bell className="w-5 h-5" />
                {materials.filter(m => m.stock <= m.reorderPoint).length > 0 ? (
                  <span className="absolute top-1 right-1 bg-amber-500 w-2.5 h-2.5 rounded-full flex items-center justify-center animate-ping border border-[#090b16] duration-1000" />
                ) : null}
              </div>
            </div>

            {/* Profile badge with store industry */}
            <div 
              className="flex items-center gap-2.5 border-l border-[#1b1c2e] pl-4 cursor-pointer group" 
              onClick={() => setActiveTab('account')}
            >
              <div className="w-8 h-8 bg-gradient-to-tr from-teal-400 to-indigo-500 rounded-full flex items-center justify-center text-slate-950 font-black text-xs border-2 border-slate-800 shadow-md group-hover:scale-105 transition-all">
                {currentUser.name ? currentUser.name.substring(0, 2).toUpperCase() : 'ME'}
              </div>
              <div className="text-left font-sans hidden sm:block">
                <span className="text-xs font-semibold text-slate-200 group-hover:text-white transition block leading-tight">{currentUser.name}</span>
                <span className="text-[9px] text-[#4ea086] font-semibold leading-none lowercase bg-teal-500/10 border border-teal-500/20 px-1 rounded block mt-0.5">{currentUser.storeName}</span>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* 3. TOAST ACTION NOTIFICATION CARDS */}
      {alertNotification && (
        <div className="bg-teal-950/80 backdrop-blur border-y border-teal-500/20 text-teal-200 shadow-xl relative z-45">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center gap-2.5 text-xs sm:text-sm font-semibold whitespace-pre-line animate-fade-in font-sans">
            <Sparkles className="w-5 h-5 text-teal-400 shrink-0 mt-0.5 animate-pulse" />
            <span>{alertNotification}</span>
          </div>
        </div>
      )}

      {/* 4. APP INNER LAYOUT MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 relative z-10">
        
        {/* ========================================================
            A. HERO BANNER - TOKOSMILE REPLICATED ELEGANTE
            ======================================================== */}
        <section className="bg-[#111325]/75 backdrop-blur border border-[#1f233f] rounded-3xl overflow-hidden shadow-2xl relative">
          {/* Subtle neon accents in banner corners */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 blur-[60px] pointer-events-none rounded-full" />
          
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 p-6 sm:p-8">
            <div className="md:col-span-12 lg:col-span-7 flex flex-col justify-center text-left py-4 relative z-10">
              <span className="text-teal-400 font-black uppercase text-xs tracking-wider border border-teal-500/30 px-2.5 py-0.5 rounded-full bg-teal-500/10 self-start mb-3">
                📅 01 May - 31 May
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white font-display tracking-tight leading-none mb-3">
                #SMART OMNICHANNEL
              </h2>
              <p className="text-sm font-medium text-slate-350 max-w-lg leading-relaxed mb-6">
                Discover seamless multi-channel stock sync. Simulasikan pembelian langsung untuk membuktikan auto-deduction bahan baku ROP (Bill of Materials) & deteksi race condition secara instan!
              </p>
              
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={triggerMockOrder}
                  className="bg-emerald-500 hover:bg-emerald-400 text-neutral-950 px-5  py-2.5 rounded-xl text-xs font-black tracking-wide flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 active:scale-95 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Simulasikan Pembelian Acak (Random Dispatch)
                </button>
                <button 
                  onClick={handleReset}
                  className="bg-[#181a30] hover:bg-[#202242] border border-[#2d3153] hover:border-[#383d6a] text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Kembalikan Data Baseline (Reset Toko)
                </button>
              </div>
            </div>

            {/* Right graphic presentation inside banner */}
            <div className="hidden lg:col-span-5 lg:flex items-center justify-center p-4 relative">
              <div className="w-full bg-gradient-to-tr from-[#161933] to-[#1f234b] border border-[#2d3262] p-5 rounded-2xl relative shadow-inner overflow-hidden flex flex-col justify-between min-h-[170px]">
                <div className="absolute top-[-10px] right-[-10px] w-16 h-16 rounded-full bg-rose-500/10 blur-md" />
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Dapur Warehouse ROP Monitor</span>
                  <span className="text-xs font-bold bg-amber-500/20 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded-full uppercase">live</span>
                </div>
                
                {/* Visualizing live material links */}
                <div className="space-y-2">
                  {materials.map(m => {
                    const isAlert = m.stock <= m.reorderPoint;
                    return (
                      <div key={m.id} className="text-xs">
                        <div className="flex justify-between font-semibold text-slate-300">
                          <span>{m.name}</span>
                          <span className={isAlert ? 'text-amber-400 animate-pulse' : 'text-slate-400'}>{m.stock} {m.unit}</span>
                        </div>
                        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-1">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${isAlert ? 'bg-amber-500 animate-pulse' : 'bg-teal-500'}`}
                            style={{ width: `${Math.min((m.stock / (m.reorderPoint * 2.5)) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            B. DUAL INTERACTIVE WIDGETS - TOKOSMILE INSPIRED 
            ======================================================== */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* LEFT CONTAINER: SHOP BY CATEGORY (TABBED INSTRUCTIONS NAVIGATION) */}
          <div className="lg:col-span-5 bg-[#0f1122]/75 backdrop-blur border border-[#1d213b] rounded-3xl p-6 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-black text-white font-display uppercase tracking-wider">Shop by Category / Fitur</h3>
                <span className="text-xs text-teal-400 font-bold hover:underline cursor-pointer flex items-center gap-0.5" onClick={() => setActiveTab('features')}>
                  See all modular catalogs <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Grid of circle buttons exactly representing TOKOSMILE category carousel but maps to the tab switchers! */}
              <div className="grid grid-cols-4 xs:grid-cols-4 sm:grid-cols-4 md:grid-cols-4 gap-4 mt-2">
                {[
                  { id: 'features', label: 'Katalog', icon: Sparkles, bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/40' },
                  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, bg: 'bg-teal-500/10 border-teal-500/20 text-teal-400 hover:bg-teal-500/20 hover:border-teal-500/40' },
                  { id: 'inventory', label: 'Stok & BOM', icon: Package, bg: 'bg-indigo-505 bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 hover:border-indigo-500/40' },
                  { id: 'concurrency', label: 'Race Lock', icon: ShieldAlert, bg: 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/40' },
                  { id: 'sentiment', label: 'Gemini AI', icon: MessageSquare, bg: 'bg-violet-500/10 border-violet-500/20 text-violet-400 hover:bg-violet-500/20 hover:border-violet-500/40' },
                  { id: 'db', label: 'Arsitektur', icon: Database, bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20 hover:border-amber-500/40' },
                  { id: 'account', label: 'Integrasi', icon: User, bg: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-500/40' },
                ].map((cat) => {
                  const isActive = activeTab === cat.id;
                  const IconComponent = cat.icon;
                  return (
                    <button 
                      key={cat.id}
                      onClick={() => setActiveTab(cat.id as any)}
                      className="flex flex-col items-center text-center gap-1.5 group cursor-pointer"
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                        isActive 
                        ? 'bg-teal-500 border-2 border-teal-300 text-slate-950 scale-110 shadow-lg shadow-teal-500/30' 
                        : `${cat.bg} border`
                      }`}>
                        <IconComponent className="w-5.5 h-0.5 w-5 h-5" />
                      </div>
                      <span className={`text-[10px] font-bold ${isActive ? 'text-teal-400 font-extrabold' : 'text-slate-400'} group-hover:text-slate-200 transition`}>
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#14172c] border border-[#212543] p-4 rounded-2xl flex items-center justify-between gap-3 mt-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center text-violet-400 shrink-0">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white leading-tight">Quick Actions & Integrasi</h4>
                  <p className="text-[10px] text-slate-400 leading-none mt-0.5">Sandi cloud digital teruji</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveTab('concurrency')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black px-3 py-1.5 rounded-lg font-mono tracking-tight flex items-center gap-1 transition"
              >
                Race Condition Lock <Sliders className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* RIGHT CONTAINER: UTILITY TABS / PENGECEKAN INTERAKTIF */}
          <div className="lg:col-span-7 bg-[#0f1122]/75 backdrop-blur border border-[#1d213b] rounded-3xl p-6 flex flex-col justify-between shadow-lg">
            <div>
              {/* Fake top utility tabs matching Electricity / Internet tabs of Toko Smile */}
              <div className="flex border-b border-[#1d2139] pb-3 mb-4 text-xs font-bold select-none whitespace-nowrap overflow-x-auto gap-4">
                <span className="text-teal-400 border-b-2 border-teal-500 pb-3 -mb-[14px] px-1 cursor-pointer">Simulasi Kasir Direct</span>
                <span className="text-slate-400 hover:text-slate-200 pb-3 -mb-[14px] px-1 cursor-pointer" onClick={() => setActiveTab('inventory')}>BOM Recipe Linkages</span>
                <span className="text-slate-400 hover:text-slate-200 pb-3 -mb-[14px] px-1 cursor-pointer" onClick={() => setActiveTab('sentiment')}>Real-time AI Sentiment</span>
              </div>

              {/* Custom Order simulation form within utility box */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end mt-2">
                
                {/* Variant Product Selector dropdown */}
                <div className="sm:col-span-4 flex flex-col text-left">
                  <label className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Select SKU Formula</label>
                  <select 
                    value={customOrderSku}
                    onChange={(e) => setCustomOrderSku(e.target.value)}
                    className="bg-[#141628] border border-[#2b2f51] rounded-xl px-3 py-2 text-xs text-white font-bold tracking-tight focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer h-10"
                  >
                    {allVariantsList.map(v => (
                      <option key={v.sku} value={v.sku}>{v.title} ({v.sku})</option>
                    ))}
                  </select>
                </div>

                {/* Platform selector */}
                <div className="sm:col-span-4 flex flex-col text-left">
                  <label className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Sales Channel</label>
                  <select
                    value={customOrderPlatform}
                    onChange={(e) => setCustomOrderPlatform(e.target.value as any)}
                    className="bg-[#141628] border border-[#2b2f51] rounded-xl px-3 py-2 text-xs text-white font-bold tracking-tight focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer h-10"
                  >
                    <option value="shopee">Shopee Mall (Orange)</option>
                    <option value="tokopedia">Tokopedia (Emerald)</option>
                    <option value="tiktok">TikTok Shop (Rose)</option>
                    <option value="whatsapp">Direct WhatsApp (Blue)</option>
                  </select>
                </div>

                {/* Quantity */}
                <div className="sm:col-span-2 flex flex-col text-left">
                  <label className="text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Pcs</label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={customOrderQty}
                    onChange={(e) => setCustomOrderQty(Math.max(1, Number(e.target.value)))}
                    className="bg-[#141628] border border-[#2b2f51] rounded-xl px-3 py-2 text-xs text-white font-bold text-center tracking-tight focus:outline-none focus:ring-1 focus:ring-teal-500 h-10"
                  />
                </div>

                {/* Checkout simulate button */}
                <div className="sm:col-span-2">
                  <button 
                    onClick={() => triggerCustomOrder(customOrderSku, customOrderPlatform, customOrderQty)}
                    className="w-full bg-[#3ab585] hover:bg-[#4bcc9a] text-slate-950 font-black tracking-tight text-xs py-2 px-3 rounded-xl h-10 flex items-center justify-center transition cursor-pointer"
                  >
                    Beli Instan
                  </button>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 bg-[#141626] p-3 rounded-xl border border-[#232747] mt-4 flex items-center justify-between">
              <span className="font-semibold text-slate-300">💡 Tip:</span>
              <span>Uji kueri aman terbebas overselling pada tab **"Race Condition Lock"** atau gunakan **"Arsitektur"** untuk melihat basis relasional ERD!</span>
            </div>
          </div>

        </section>

        {/* ========================================================
            C. SPECIAL PRODUCT FOR YOU - MULTI PLATFORM STOCKS EXPANSIONS
            ======================================================== */}
        <section className="bg-[#0f1122]/75 backdrop-blur border border-[#1d213b] rounded-3xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <div className="text-left">
              <h3 className="text-sm font-black text-white font-display uppercase tracking-wider">Special Product for you</h3>
              <p className="text-xs text-slate-400">Inventory breakdown per platform marketplace (Shopee, Tokopedia, TikTok Shop)</p>
            </div>
            
            <button 
              onClick={() => setActiveTab('inventory')}
              className="text-xs text-teal-400 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              Kelola Variant Formula <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map(p => {
              return p.variants.map(v => {
                const totalCalculated = (v.shopeeStock || 0) + (v.tokopediaStock || 0) + (v.tiktokStock || 0);
                const isAlert = v.stock <= v.reorderPoint;
                
                return (
                  <div 
                    key={v.id} 
                    className="bg-[#15172a] border border-[#262947] hover:border-[#3c4174] transition-all rounded-2xl p-4 flex flex-col justify-between group text-left shadow"
                  >
                    <div>
                      {/* Colorful Placeholder graphic of the product cookie jar / box */}
                      <div className="w-full h-32 rounded-xl bg-gradient-to-tr from-[#1b1e3b] to-[#262c5e] border border-[#2a3068] group-hover:from-[#21254d] group-hover:to-[#2d336f] transition-all flex flex-col items-center justify-center relative overflow-hidden mb-3.5">
                        <div className="absolute top-2 right-2 flex gap-1">
                          <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[9px] font-bold font-mono px-1 rounded-md">SP: {v.shopeeStock}</span>
                          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-bold font-mono px-1 rounded-md">TP: {v.tokopediaStock}</span>
                        </div>
                        
                        <Package className="w-10 h-10 text-teal-400 opacity-80 mb-1" />
                        <span className="font-mono text-[9px] text-[#4ea086] font-semibold tracking-wider uppercase">{v.sku}</span>
                      </div>

                      {/* Info & Title */}
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Variant {v.name}</span>
                        <div className="flex items-center gap-0.5 text-amber-400 text-[10px] font-black shrink-0">
                          <Star className="w-3 h-3 fill-current" />
                          <span>4.9</span>
                        </div>
                      </div>

                      <h4 className="text-sm font-black text-white hover:text-teal-400 transition leading-snug mt-1.5 font-display min-h-[36px]">
                        {p.name}
                      </h4>

                      {/* Stock splitter bar */}
                      <div className="my-4">
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 mb-1.5 font-mono">
                          <span>Multiplatform Stock:</span>
                          <span className={isAlert ? 'text-amber-400 font-extrabold animate-pulse' : 'text-slate-300 font-black'}>
                            {totalCalculated} unit {isAlert && '(Critical)'}
                          </span>
                        </div>
                        
                        {/* Beautiful color splits */}
                        <div className="w-full bg-[#0a0c16] h-3.5 rounded-lg overflow-hidden flex border border-[#25283f]">
                          {v.shopeeStock > 0 && (
                            <div 
                              className="h-full bg-[#ff5722]" 
                              title={`Shopee Stock: ${v.shopeeStock}`}
                              style={{ width: `${(v.shopeeStock / (totalCalculated || 1)) * 100}%` }}
                            />
                          )}
                          {v.tokopediaStock > 0 && (
                            <div 
                              className="h-full bg-[#03ac0e]" 
                              title={`Tokopedia Stock: ${v.tokopediaStock}`}
                              style={{ width: `${(v.tokopediaStock / (totalCalculated || 1)) * 100}%` }}
                            />
                          )}
                          {v.tiktokStock > 0 && (
                            <div 
                              className="h-full bg-[#ff0050]" 
                              title={`TikTok Stock: ${v.tiktokStock}`}
                              style={{ width: `${(v.tiktokStock / (totalCalculated || 1)) * 100}%` }}
                            />
                          )}
                          {totalCalculated === 0 && (
                            <div className="w-full bg-rose-600 h-full flex items-center justify-center text-[8px] font-bold text-white uppercase font-mono">
                              stok habis
                            </div>
                          )}
                        </div>

                        {/* Labels representation */}
                        <div className="flex justify-between text-[9px] font-sans font-bold text-slate-400 mt-1.5">
                          <span className="text-orange-500">Shopee ({v.shopeeStock})</span>
                          <span className="text-emerald-500">Tokopedia ({v.tokopediaStock})</span>
                          <span className="text-rose-500">TikTok ({v.tiktokStock})</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#20233b] mt-2">
                      <span className="text-sm font-extrabold text-white font-mono">
                        Rp {p.price?.toLocaleString('id-ID')}
                      </span>
                      <button 
                        onClick={() => {
                          setCustomOrderSku(v.sku);
                          showToast(`✅ Varian "${v.sku}" dipasang di widget Simulasi Kasir! Gunakan widget di atas untuk meluncurkan transaksi.`);
                        }}
                        className="bg-teal-500/10 hover:bg-teal-500 text-teal-400 hover:text-[#090b16] border border-teal-500/20 text-[10px] font-black px-2.5 py-1.5 rounded-lg transition"
                      >
                        Beli Varian
                      </button>
                    </div>

                  </div>
                );
              });
            })}
          </div>
        </section>

        {/* ========================================================
            D. INTEGRATED ACTIVE VIEW SCREEN INTERFACES
            ======================================================== */}
        <section className="bg-[#0f1122]/75 backdrop-blur border border-[#1d213b] rounded-3xl p-6 shadow-2xl relative">
          
          {/* Header indicator for active simulator tab screen */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#1f223f] pb-4 mb-6 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" />
                <h3 className="text-base font-black text-white uppercase font-display tracking-tight text-left">
                  Seksi: {
                    activeTab === 'features' ? 'Katalog Fitur WarungSmart' :
                    activeTab === 'dashboard' ? 'Control Panel Dashboard' :
                    activeTab === 'inventory' ? 'Inventory Stok & Formula Linkages' :
                    activeTab === 'concurrency' ? 'Race Condition Concurrency Simulator' :
                    activeTab === 'sentiment' ? 'Sentiment Evaluator Core' :
                    activeTab === 'db' ? 'Arsitektur Relational ERP' : 'Profil & Integrasi Toko'
                  }
                </h3>
              </div>
              <p className="text-xs text-slate-400 text-left mt-0.5">Sistem memproses komit aman di platform sandbox database v1.8</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-[#181932] border border-[#26284a] rounded text-[10px] font-mono text-slate-400 uppercase">
                Tab: {activeTab}
              </span>
            </div>
          </div>

          <div className="relative animate-fade-in">
            {activeTab === 'features' && (
              <FeaturesCatalog onNavigateToTab={(tabKey) => setActiveTab(tabKey as any)} />
            )}

            {activeTab === 'dashboard' && (
              <Dashboard 
                orders={orders} 
                reviews={reviews} 
                materials={materials} 
                onTriggerMockOrder={triggerMockOrder}
                onResetData={handleReset}
              />
            )}

            {activeTab === 'inventory' && (
              <InventoryManager 
                products={products} 
                onAddProduct={(newProd) => setProducts(prev => [newProd, ...prev])} 
                showToast={showToast} 
              />
            )}

            {activeTab === 'concurrency' && (
              <LockingSimulator 
                onShowSimulationResult={(data) => showModal(
                  'Simulasi Concurrency Selesai',
                  'Hasil pengujian balapan thread pesanan paralel dari Shopee & TikTok Shop.',
                  'concurrency_result',
                  data
                )}
              />
            )}

            {activeTab === 'sentiment' && (
              <SentimentTracker 
                onAddReview={addReview} 
                reviews={reviews} 
                onShowAnalysisModal={(data) => showModal(
                  'Hasil Analisis Bahasa Indonesia Terproses (Gemini AI)',
                  'Model AI berhasil parse topik keluhan & mengklasifikasikan sentimen secara real-time.',
                  'sentiment_result',
                  data
                )}
              />
            )}

            {activeTab === 'db' && (
              <DBVisualizer />
            )}

            {activeTab === 'account' && (
              <UserProfilePanel 
                user={currentUser} 
                ordersCount={orders.length} 
                materialsCount={materials.length} 
                onUpdateUser={(updated) => {
                  setCurrentUser(updated);
                  showToast('Profil & Metadata Toko Berhasil Diperbarui!');
                }} 
                onLogout={() => {
                  setCurrentUser(null);
                  setActiveTab('features');
                  showToast('Sesi Berhasil Diakhiri. Sampai jumpa kembali!');
                }}
                showModalTrigger={showModal}
              />
            )}
          </div>
        </section>

      </main>

      {/* 5. POPUP RESULT MODAL */}
      <ResultModal modal={modal} onClose={closeModal} />

      {/* 6. SYSTEM FOOTER INFO */}
      <footer className="bg-[#0b0c15] text-slate-400 text-xs border-t border-[#1a1d33] py-8 text-center mt-12 relative z-10 selection:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 sm:px-6 lg:px-8">
          <p className="font-sans text-[11px] text-slate-500 font-sans text-left leading-relaxed">
            &copy; 2026 TOKOSMILE Omnichannel Centralization. Dirancang eksklusif bagi Usaha Mikro Indonesia dengan standard Keamanan Transaksi & Artificial Intelligence handal. Original design inspired by TOKOSMILE. Registered WS licensed v2.8.
          </p>
          <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 shrink-0">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block animate-pulse" /> Cloud Run Container Active</span>
            <span>Port 3000 (Live)</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
