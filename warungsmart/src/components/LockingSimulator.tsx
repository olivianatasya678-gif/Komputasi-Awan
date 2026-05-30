/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Play, 
  RotateCcw, 
  Database, 
  Sliders, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ArrowRight,
  Calculator,
  Calendar,
  Layers,
  ShoppingBag
} from 'lucide-react';
import { SimulationLog } from '../types';

interface LockingSimulatorProps {
  onShowSimulationResult?: (data: any) => void;
}

export default function LockingSimulator({ onShowSimulationResult }: LockingSimulatorProps) {
  // --- STATE FOR CONCURRENCY SIMULATOR ---
  const [initialStock, setInitialStock] = useState<number>(5);
  const [simMode, setSimMode] = useState<'naive' | 'atomic' | 'pessimistic'>('atomic');
  const [delayMs, setDelayMs] = useState<number>(1200); // simulated backend calculation delay
  const [isRunning, setIsRunning] = useState<boolean>(false);
  
  // Simulated runtime logs and stock state
  const [logs, setLogs] = useState<SimulationLog[]>([]);
  const [currentStock, setCurrentStock] = useState<number>(5);
  const [shopeeStatus, setShopeeStatus] = useState<'idle' | 'reading' | 'waiting' | 'writing' | 'success' | 'failed'>('idle');
  const [tiktokStatus, setTiktokStatus] = useState<'idle' | 'reading' | 'waiting' | 'writing' | 'success' | 'failed'>('idle');
  const [shopeeSalesQty] = useState<number>(4); // Shopee order wants 4 units
  const [tiktokSalesQty] = useState<number>(3);  // TikTok Shop order wants 3 units (total 7 units, initial stock 5. Overselling should be blocked!)

  // --- STATE FOR SMART REORDER POINT CALCULATOR ---
  const [materialName, setMaterialName] = useState<string>('Bubuk Cokelat Premium');
  const [dailyVelocity, setDailyVelocity] = useState<number>(2.5); // kg consumed per day
  const [leadTimeDays, setLeadTimeDays] = useState<number>(4);      // delivery days from supplier
  const [safetyStockMultiplier, setSafetyStockMultiplier] = useState<number>(1.5); // SS sizing factor
  const [materialCurrentStock, setMaterialCurrentStock] = useState<number>(12);   // kg currently in stock
  const [materialUnit, setMaterialUnit] = useState<string>('kg');

  // --- DERIVED ROP CALCULATION VALUES ---
  // ROP = (Average Daily Usage * Lead Time) + Safety Stock
  // Let us define Safety Stock as (Daily Velocity * Lead Time) * (Multiplier - 1.0)
  const averageLeadTimeDemand = dailyVelocity * leadTimeDays;
  const safetyStock = Number((averageLeadTimeDemand * (safetyStockMultiplier - 1)).toFixed(2));
  const reorderPoint = Number((averageLeadTimeDemand + safetyStock).toFixed(2));
  const remainingDays = dailyVelocity > 0 ? Number((materialCurrentStock / dailyVelocity).toFixed(1)) : 999;
  const isBufferCriticallyLow = materialCurrentStock <= reorderPoint;

  // Reset Concurrency Simulator
  const resetSimulator = () => {
    setCurrentStock(initialStock);
    setLogs([]);
    setShopeeStatus('idle');
    setTiktokStatus('idle');
    setIsRunning(false);
  };

  useEffect(() => {
    setCurrentStock(initialStock);
  }, [initialStock]);

  // Run the Concurrency Simulator Async
  const runSimulation = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setLogs([]);
    setCurrentStock(initialStock);
    
    const startTimeStr = () => new Date().toLocaleTimeString();
    
    const pushLog = (origin: string, message: string, type: 'info' | 'success' | 'warn' | 'error', sqlQuery?: string) => {
      setLogs(prev => [...prev, {
        timestamp: startTimeStr(),
        origin,
        message,
        type,
        sqlQuery
      }]);
    };

    pushLog('Sistem', `Memulai simulasi pesanan masuk bersamaan. Level Stok Awal = ${initialStock} unit.`, 'info');
    pushLog('Sistem', `Aturan Pembelian: Shopee order membeli ${shopeeSalesQty} unit, TikTok Shop membeli ${tiktokSalesQty} unit. (Total dibutuhkan: 7)`, 'info');

    // Setup statuses
    setShopeeStatus('reading');
    setTiktokStatus('reading');

    // Simulate concurrent read
    pushLog('Database', 'Menerima koneksi masuk dari Thread Shopee dan Thread TikTok Shop.', 'info');
    pushLog('Thread Shopee', 'Membaca data: SELECT stock FROM product_variants WHERE sku = \'CK-COOKIE-250\';', 'info', 'SELECT stock FROM product_variants WHERE sku = \'CK-COOKIE-250\';');
    pushLog('Thread TikTok', 'Membaca data: SELECT stock FROM product_variants WHERE sku = \'CK-COOKIE-250\';', 'info', 'SELECT stock FROM product_variants WHERE sku = \'CK-COOKIE-250\';');

    // Both threads see the lock condition
    let shopeeSeenStock = initialStock;
    let tiktokSeenStock = initialStock;

    pushLog('Thread Shopee', `Melihat stok tersedia = ${shopeeSeenStock} unit.`, 'info');
    pushLog('Thread TikTok', `Melihat stok tersedia = ${tiktokSeenStock} unit.`, 'info');

    if (simMode === 'pessimistic') {
      pushLog('Locks Master', 'Mode Pesimistik aktif: Mengunci baris data dengan FOR UPDATE.', 'warn');
      pushLog('Thread Shopee', 'Mengajukan kunci baris (Row Lock).', 'info', 'BEGIN;\nSELECT stock FROM product_variants WHERE sku = \'CK-COOKIE-250\' FOR UPDATE;');
      
      // Shopee gets lock
      setShopeeStatus('writing');
      setTiktokStatus('waiting');
      pushLog('Locks Master', 'Kunci diberikan ke Thread Shopee. Thread TikTok dipaksa menunggu (state LOCK WAIT).', 'warn');
      
      // Delay for processing
      await new Promise(resolve => setTimeout(resolve, delayMs));

      // Shopee writes
      if (shopeeSeenStock >= shopeeSalesQty) {
        const afterShopee = shopeeSeenStock - shopeeSalesQty;
        setCurrentStock(afterShopee);
        setShopeeStatus('success');
        pushLog('Thread Shopee', `Menyelesaikan penulisan stok. Mengurangi ${shopeeSalesQty} unit. Sisa stok: ${afterShopee} unit.`, 'success', `UPDATE product_variants SET stock = ${afterShopee} WHERE sku = 'CK-COOKIE-250';\nCOMMIT;`);
        pushLog('Locks Master', 'Thread Shopee melepaskan Row Lock (COMMIT).', 'success');

        // TikTok wakes up and reads fresh stock
        setTiktokStatus('reading');
        pushLog('Thread TikTok', 'Membaca kembali stok setelah lock lepas: SELECT stock FROM product_variants...', 'info', 'SELECT stock FROM product_variants WHERE sku = \'CK-COOKIE-250\';');
        tiktokSeenStock = afterShopee; // Sees fresh stock
        pushLog('Thread TikTok', `Melihat stok terbaru = ${tiktokSeenStock} unit. (Dibutuhkan: ${tiktokSalesQty})`, 'warn');

        setTiktokStatus('writing');
        await new Promise(resolve => setTimeout(resolve, 800));

        if (tiktokSeenStock >= tiktokSalesQty) {
          const afterTiktok = tiktokSeenStock - tiktokSalesQty;
          setCurrentStock(afterTiktok);
          setTiktokStatus('success');
          pushLog('Thread TikTok', `Berhasil mengurangi ${tiktokSalesQty} unit. Sisa stok final: ${afterTiktok} unit.`, 'success');
        } else {
          setTiktokStatus('failed');
          pushLog('Thread TikTok', `Gagal! Stok tidak cukup (${tiktokSeenStock} < ${tiktokSalesQty}). Transaksi dibatalkan (ROLLBACK).`, 'error');
        }
      } else {
        setShopeeStatus('failed');
        pushLog('Thread Shopee', 'Pembelian Shopee Gagal karena stok kurang.', 'error');
        pushLog('Locks Master', 'Thread Shopee melepaskan Row Lock (ROLLBACK).', 'success');
        
        // TikTok wakes up
        setTiktokStatus('reading');
        tiktokSeenStock = initialStock;
        setTiktokStatus('writing');
        await new Promise(resolve => setTimeout(resolve, 800));

        if (tiktokSeenStock >= tiktokSalesQty) {
          const afterTiktok = tiktokSeenStock - tiktokSalesQty;
          setCurrentStock(afterTiktok);
          setTiktokStatus('success');
          pushLog('Thread TikTok', `TikTok Shop Berhasil memproses pesanan ${tiktokSalesQty} unit.`, 'success');
        } else {
          setTiktokStatus('failed');
          pushLog('Thread TikTok', 'TikTok Shop Gagal.', 'error');
        }
      }

    } else if (simMode === 'atomic') {
      pushLog('Sistem', 'Mode Atomic Base Update aktif: Menggunakan kueri bersyarat satu kali jalan.', 'warn');
      
      // Shopee fires update query
      setShopeeStatus('writing');
      pushLog('Thread Shopee', 'Mengeksekusi kueri aman.', 'info', `UPDATE product_variants SET stock = stock - ${shopeeSalesQty} WHERE sku = 'CK-COOKIE-250' AND stock >= ${shopeeSalesQty};`);
      
      // TikTok fires update query at same time
      setTiktokStatus('writing');
      pushLog('Thread TikTok', 'Mengeksekusi kueri aman.', 'info', `UPDATE product_variants SET stock = stock - ${tiktokSalesQty} WHERE sku = 'CK-COOKIE-250' AND stock >= ${tiktokSalesQty};`);

      await new Promise(resolve => setTimeout(resolve, delayMs));

      // Shopee wins database latch race
      const afterShopee = initialStock - shopeeSalesQty;
      setCurrentStock(afterShopee);
      setShopeeStatus('success');
      pushLog('Database', `Thread Shopee memenangkan latch race. Kueri mengupdate 1 baris. Sisa Stok: ${afterShopee}.`, 'success');
      
      // TikTok execute hits database next, but conditions "stock >= 3" fails because current stock is 1
      if (afterShopee >= tiktokSalesQty) {
        const afterTiktok = afterShopee - tiktokSalesQty;
        setCurrentStock(afterTiktok);
        setTiktokStatus('success');
        pushLog('Database', `Thread TikTok berhasil diperbarui karena stok cukup. Stok final: ${afterTiktok}.`, 'success');
      } else {
        setTiktokStatus('failed');
        pushLog('Database', `Kueri Thread TikTok mengembalikan 0 baris terpengaruh (Affected Rows = 0) karena 'stock >= ${tiktokSalesQty}' Gagal!`, 'error');
        pushLog('Thread TikTok', `Ditolak oleh Database Engine secara aman! Tidak terjadi oversell.`, 'error');
      }

    } else {
      // NAIVE MODE (RACE CONDITION CORRUPTION IMMINENT!)
      pushLog('Sistem', 'PERINGATAN! Mode Naif aktif (Tanpa proteksi persaingan data).', 'error');
      
      setShopeeStatus('writing');
      setTiktokStatus('writing');

      pushLog('Thread Shopee', `Menghitung di memori backend: ${shopeeSeenStock} - ${shopeeSalesQty} = ${shopeeSeenStock - shopeeSalesQty}`, 'warn');
      pushLog('Thread TikTok', `Menghitung di memori backend: ${tiktokSeenStock} - ${tiktokSalesQty} = ${tiktokSeenStock - tiktokSalesQty}`, 'warn');

      await new Promise(resolve => setTimeout(resolve, delayMs));

      // Simulated collision write: Shopee saves first
      const afterShopee = shopeeSeenStock - shopeeSalesQty;
      setCurrentStock(afterShopee);
      pushLog('Thread Shopee', `Menuliskan stok terbaru ke database = ${afterShopee} unit.`, 'success', `UPDATE product_variants SET stock = ${afterShopee} WHERE sku = 'CK-COOKIE-250';`);
      setShopeeStatus('success');

      // TikTok saves based on STALE data read at start (tiktokSeenStock was 5)
      const afterTiktok = tiktokSeenStock - tiktokSalesQty;
      setCurrentStock(afterTiktok);
      pushLog('Thread TikTok', `Menuliskan stok terbaru ke database = ${afterTiktok} unit (Mengganti hasil tulisan Shopee!).`, 'success', `UPDATE product_variants SET stock = ${afterTiktok} WHERE sku = 'CK-COOKIE-250';`);
      setTiktokStatus('success');

      pushLog('Sistem', `KORUPSI DATA TERJADI! Stok awal fisik asli: ${initialStock} unit. Terjual total: ${shopeeSalesQty} + ${tiktokSalesQty} = 7 unit. Stok final di laci database tersisa: ${afterTiktok} unit!`, 'error');
      pushLog('Sistem', 'Bahaya Tersembunyi: Toko offline/online akan kehilangan inventori tanpa rekonsiliasi yang jelas!', 'error');
    }

    if (onShowSimulationResult) {
      const finalStk = simMode === 'naive' ? (initialStock - tiktokSalesQty) : (initialStock - shopeeSalesQty);
      const isCorrupted = simMode === 'naive';
      const conclusion = simMode === 'naive' 
        ? `RACE CONDITION TERDETEKSI! Karena Thread TikTok menyimpan data menggunakan pembacaan awal yang basi (Stale Read), perubahan stok dari Shopee tertimpa habis! Stok tersisa di database ${finalStk} unit, padahal barang fisik laku terjual total 7 unit.`
        : simMode === 'atomic' 
          ? `AMAN! Dengan query bersyarat database conditional update ("WHERE stock >= qty"), database menolak pesanan TikTok secara otomatis saat stok berkurang di bawah limit. Terhindar dari kondisi overselling secara andal!`
          : `AMAN! Menggunakan Row Lock ("FOR UPDATE"), kueri Shopee menahan eksekusi TikTok sampai transaksi pertama selesai (COMMIT). TikTok mendeteksi stok tersisa tinggal 1, lalu membatalkan transaksi dengan aman.`;
      
      onShowSimulationResult({
        mode: simMode === 'naive' ? 'Naif (No Protection)' : simMode === 'atomic' ? 'Atomic Conditional Update' : 'Pessimistic Row Lock (FOR UPDATE)',
        initialStock,
        shopeeQty: shopeeSalesQty,
        tiktokQty: tiktokSalesQty,
        finalStock: finalStk,
        isCorrupted,
        conclusion
      });
    }

    setIsRunning(false);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      {/* 1. RACE CONDITION SIMULATOR CARD */}
      <div id="concurrency-simulator" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-450 text-red-400" />
              <div>
                <h4 className="text-sm font-bold">Simulator Pencegahaan Race Condition</h4>
                <p className="text-[11px] text-slate-400">Kasus balapan pesanan omnichannel Shopee vs TikTok Shop</p>
              </div>
            </div>
            <span className="bg-red-950/40 text-red-400 border border-red-900/40 text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase">
              Omnichannel Safe
            </span>
          </div>

          <div className="p-6 flex flex-col gap-5">
            {/* Simulation controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60 text-xs">
              <div>
                <label className="block text-slate-500 font-medium mb-1">Stok Awal Produk:</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="20"
                    disabled={isRunning}
                    value={initialStock}
                    onChange={(e) => setInitialStock(parseInt(e.target.value) || 5)}
                    className="w-full bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-slate-800 font-bold font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <span className="text-slate-500">pcs</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-medium mb-1">Cara Pencegahan (Sistem):</label>
                <select
                  disabled={isRunning}
                  value={simMode}
                  onChange={(e) => setSimMode(e.target.value as any)}
                  className="w-full bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="naive">Mode Naif (Tidak Aman - Rusak)</option>
                  <option value="atomic">Atomic Update (Cepat &amp; Aman)</option>
                  <option value="pessimistic">Pessimistic Locking (FOR UPDATE)</option>
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={runSimulation}
                  disabled={isRunning}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-350 text-white font-semibold py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition duration-155"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Jalankan Simulasi</span>
                </button>
              </div>
            </div>

            {/* Simulated Threads Visual Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1">
              {/* Shopee Thread Box */}
              <div className="bg-orange-50/40 border border-orange-100 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex justify-between items-center border-b border-orange-100/60 pb-1.5">
                  <span className="font-bold text-orange-600 text-xs flex items-center gap-1">
                    <ShoppingBag className="w-3.5 h-3.5" /> Thread 1: Shopee
                  </span>
                  <span className="text-[10px] text-orange-500 font-medium">Beli: 4 pcs</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Operation State:</span>
                    <span className="font-bold uppercase font-mono">
                      {shopeeStatus === 'idle' && 'Idle'}
                      {shopeeStatus === 'reading' && 'Membaca Stok (GET)'}
                      {shopeeStatus === 'waiting' && 'Menunggu Kunci (WAIT)'}
                      {shopeeStatus === 'writing' && 'Memproses Penulisan'}
                      {shopeeStatus === 'success' && 'SUKSES BERHASIL'}
                      {shopeeStatus === 'failed' && 'DITOLAK (REJECTED)'}
                    </span>
                  </div>
                  {/* Status lights bar */}
                  <div className="grid grid-cols-4 gap-1 h-2 rounded overflow-hidden">
                    <div className={`h-full ${shopeeStatus !== 'idle' ? 'bg-orange-400' : 'bg-slate-200'}`} />
                    <div className={`h-full ${shopeeStatus === 'waiting' ? 'bg-amber-400 animate-pulse' : shopeeStatus === 'writing' || shopeeStatus === 'success' || shopeeStatus === 'failed' ? 'bg-orange-500' : 'bg-slate-200'}`} />
                    <div className={`h-full ${shopeeStatus === 'writing' ? 'bg-sky-500 animate-pulse' : shopeeStatus === 'success' || shopeeStatus === 'failed' ? 'bg-sky-600' : 'bg-slate-200'}`} />
                    <div className={`h-full ${shopeeStatus === 'success' ? 'bg-emerald-500' : shopeeStatus === 'failed' ? 'bg-red-500' : 'bg-slate-200'}`} />
                  </div>
                  
                  <div className="mt-1 flex justify-center">
                    {shopeeStatus === 'success' && (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Transaksi Berhasil
                      </div>
                    )}
                    {shopeeStatus === 'failed' && (
                      <div className="flex items-center gap-1.5 text-xs text-rose-700 font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                        <XCircle className="w-3.5 h-3.5" /> Pembelian Ditolak!
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* TikTok Shop Thread Box */}
              <div className="bg-slate-900/5 text-slate-900 border border-slate-200 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex justify-between items-center border-b border-slate-200 pb-1.5">
                  <span className="font-bold text-slate-800 text-xs flex items-center gap-1">
                    <ShoppingBag className="w-3.5 h-3.5" /> Thread 2: TikTok Shop
                  </span>
                  <span className="text-[10px] text-slate-600 font-medium">Beli: 3 pcs</span>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Operation State:</span>
                    <span className="font-bold uppercase font-mono">
                      {tiktokStatus === 'idle' && 'Idle'}
                      {tiktokStatus === 'reading' && 'Membaca Stok (GET)'}
                      {tiktokStatus === 'waiting' && 'Menunggu Kunci (WAIT)'}
                      {tiktokStatus === 'writing' && 'Memproses Penulisan'}
                      {tiktokStatus === 'success' && 'SUKSES BERHASIL'}
                      {tiktokStatus === 'failed' && 'DITOLAK (REJECTED)'}
                    </span>
                  </div>
                  {/* Status lights bar */}
                  <div className="grid grid-cols-4 gap-1 h-2 rounded overflow-hidden">
                    <div className={`h-full ${tiktokStatus !== 'idle' ? 'bg-indigo-400' : 'bg-slate-200'}`} />
                    <div className={`h-full ${tiktokStatus === 'waiting' ? 'bg-amber-400 animate-pulse' : tiktokStatus === 'writing' || tiktokStatus === 'success' || tiktokStatus === 'failed' ? 'bg-indigo-505' : 'bg-slate-200'}`} />
                    <div className={`h-full ${tiktokStatus === 'writing' ? 'bg-sky-500 animate-pulse' : tiktokStatus === 'success' || tiktokStatus === 'failed' ? 'bg-sky-600' : 'bg-slate-200'}`} />
                    <div className={`h-full ${tiktokStatus === 'success' ? 'bg-emerald-500' : tiktokStatus === 'failed' ? 'bg-red-500' : 'bg-slate-200'}`} />
                  </div>

                  <div className="mt-1 flex justify-center">
                    {tiktokStatus === 'success' && (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Transaksi Berhasil
                      </div>
                    )}
                    {tiktokStatus === 'failed' && (
                      <div className="flex items-center gap-1.5 text-xs text-rose-700 font-semibold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                        <XCircle className="w-3.5 h-3.5" /> Pembelian Ditolak!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Central Database Stock View */}
            <div className="p-4 bg-slate-900 rounded-xl text-white text-center flex flex-col gap-1 items-center justify-center border border-slate-800 shadow-inner">
              <span className="text-[10px] uppercase font-mono text-slate-500 font-bold tracking-wider">DATABASE CENTRAL LEVEL STOK</span>
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                <span className="text-2xl font-black font-mono tracking-tight text-white">{currentStock}</span>
                <span className="text-slate-400 text-xs">pcs tersisa</span>
              </div>
            </div>

            {/* Live Step Logs */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-slate-600 tracking-wider">LOG DATABASE &amp; THREADS SERVER:</span>
              <div className="bg-slate-950 text-slate-350 p-3 rounded-xl border border-slate-850 font-mono text-[11px] leading-relaxed max-h-[170px] overflow-y-auto flex flex-col gap-1.5">
                {logs.length === 0 ? (
                  <span className="text-slate-600 italic text-center py-4">Belum ada aktivitas. Tekan &quot;Jalankan Simulasi&quot; di atas.</span>
                ) : (
                  logs.map((log, index) => {
                    const originColor = 
                      log.origin === 'Thread Shopee' ? 'text-orange-400' :
                      log.origin === 'Thread TikTok' ? 'text-indigo-400' :
                      log.origin === 'Locks Master' ? 'text-amber-400' : 'text-slate-400';

                    const logStyle = 
                      log.type === 'error' ? 'text-red-400 font-bold bg-red-950/20 px-2 py-1 rounded' :
                      log.type === 'success' ? 'text-emerald-400' :
                      log.type === 'warn' ? 'text-amber-300' : 'text-slate-300';

                    return (
                      <div key={index} className="flex flex-col gap-1 border-b border-slate-900 pb-1">
                        <div className="flex items-start gap-1 justify-between">
                          <div className="flex items-start gap-1.5">
                            <span className="text-slate-600">[{log.timestamp}]</span>
                            <span className={`font-bold shrink-0 ${originColor}`}>[{log.origin}]</span>
                            <span className={logStyle}>{log.message}</span>
                          </div>
                        </div>
                        {log.sqlQuery && (
                          <pre className="bg-slate-900/60 p-2 rounded text-[10px] text-emerald-500 border-l-2 border-emerald-500 font-sans mt-0.5 overflow-x-auto">
                            <code>{log.sqlQuery}</code>
                          </pre>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Info card footer with action */}
        <div className="bg-slate-550/10 bg-slate-50 border-t border-slate-205 py-3.5 px-6 flex justify-between items-center text-xs text-slate-500">
          <span>Stresstesting multi-user checkout.</span>
          <button 
            onClick={resetSimulator}
            className="flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-900 transition"
          >
            <RotateCcw className="w-3 h-3" /> Reset Simulasi
          </button>
        </div>
      </div>

      {/* 2. SMART REORDER POINT CALCULATOR CARD */}
      <div id="reorder-calculator" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" />
              <div>
                <h4 className="text-sm font-bold">Kalkulator Smart Reorder Point (Bahan Baku)</h4>
                <p className="text-[11px] text-slate-400">Peringatan otomatis restok bahan baku berdasarkan pola penjualan</p>
              </div>
            </div>
            <span className="bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase">
              BOM Optimized
            </span>
          </div>

          <div className="p-6 flex flex-col gap-6">
            {/* Quick Math Explanation */}
            <div className="bg-indigo-50/60 border border-indigo-100/80 rounded-xl p-4 flex gap-3 text-xs text-indigo-950">
              <span className="text-xl shrink-0">💡</span>
              <div>
                <span className="font-bold text-indigo-900 block mb-1">Algoritma Reorder Point (ROP):</span>
                <span>Rumus ilmiah manajemen rantai pasok: </span>
                <code className="bg-indigo-100 text-indigo-955 px-1 py-0.5 rounded font-mono font-bold">ROP = (d x LT) + SS</code>
                <span className="block mt-1">
                  Di mana <code className="font-semibold">d (Velocity)</code> gampangnya adalah total konsumsi bahan per hari berdasarkan porsi resep produk terlaris di pasar e-commerce, <code className="font-semibold">LT (Lead Time)</code> waktu kirim kurir, dan <code className="font-semibold text-rose-700">SS (Safety Stock)</code> cadangan darurat.
                </span>
              </div>
            </div>

            {/* Inputs sliders */}
            <div className="flex flex-col gap-5">
              <div>
                <div className="flex justify-between items-center text-sm mb-1.5">
                  <label className="text-slate-700 font-semibold flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-slate-400" /> Nama Bahan / Material:
                  </label>
                  <input
                    type="text"
                    value={materialName}
                    onChange={(e) => setMaterialName(e.target.value)}
                    className="border border-slate-200 rounded px-2 py-0.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 w-44"
                  />
                </div>
              </div>

              {/* Slider 1: Sales Velocity */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-600 font-medium">Laju Konsumsi Harian (d - Velocity):</span>
                  <span className="font-mono font-bold text-emerald-600">{dailyVelocity} {materialUnit} / hari</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="15"
                  step="0.5"
                  value={dailyVelocity}
                  onChange={(e) => setDailyVelocity(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              {/* Slider 2: Lead time days */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-600 font-medium font-sans">Waktu Kirim Supplier (LT - Lead Time):</span>
                  <span className="font-mono font-bold text-sky-600">{leadTimeDays} Hari Kerja</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="14"
                  step="1"
                  value={leadTimeDays}
                  onChange={(e) => setLeadTimeDays(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
              </div>

              {/* Slider 3: Safety stock buffer */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-600 font-medium">Faktor Pengali Stok Pengaman (SS Buffer):</span>
                  <span className="font-mono font-bold text-indigo-600">x{safetyStockMultiplier} ({Number(((safetyStockMultiplier - 1) * 100).toFixed(0))}% buffer)</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="2.5"
                  step="0.1"
                  value={safetyStockMultiplier}
                  onChange={(e) => setSafetyStockMultiplier(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Slider 4: Current Materials Stock */}
              <div className="border-t border-slate-100 pt-3">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-800 font-semibold">Tingkat STOK SEKARANG di Gudang:</span>
                  <span className="font-mono font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded">{materialCurrentStock} {materialUnit}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  step="1"
                  value={materialCurrentStock}
                  onChange={(e) => setMaterialCurrentStock(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-250 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-slate-700"
                />
              </div>
            </div>

            {/* Output Gauges / Alerts */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-indigo-50/40 border border-indigo-100 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-indigo-500 font-bold uppercase font-mono tracking-wider">REORDER POINT (ROP)</span>
                <span className="text-2xl font-black font-mono text-indigo-950 mt-1">{reorderPoint} <span className="text-xs font-normal">{materialUnit}</span></span>
                <p className="text-[10px] text-indigo-600 mt-1 font-sans">
                  Pesan bahan baru saat menyentuh level ini.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase font-mono tracking-wider">HARI TERSEDIA</span>
                <span className="text-2xl font-black font-mono text-slate-800 mt-1">{remainingDays} <span className="text-xs font-normal">Hari</span></span>
                <p className="text-[10px] text-slate-500 mt-1">
                  Level stok habis dalam kisaran ini.
                </p>
              </div>
            </div>

            {/* Smart Advice Decision recommendation */}
            <div>
              {isBufferCriticallyLow ? (
                <div className="bg-rose-50 border border-rose-100 text-rose-950 p-4 rounded-xl flex gap-3 text-xs">
                  <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-rose-800 block mb-1">STATUS: SEGERA REORDER BAHAN!</span>
                    <span>Sisa stok Anda ({materialCurrentStock} {materialUnit}) sudah berada di bawah ambang batas aman ROP ({reorderPoint} {materialUnit}). Bahan akan habis dalam {remainingDays} hari sedangkan ekspedisi penyuplai butuh waktu minimal {leadTimeDays} hari! Anda terancam kehabisan stok (Stockout).</span>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-150 text-emerald-950 p-4 rounded-xl flex gap-3 text-xs">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-emerald-800 block mb-1">STATUS: LEVEL AMAN</span>
                    <span>Persediaan bahan baku Anda ({materialCurrentStock} {materialUnit}) masih berada di atas limit ROP ({reorderPoint} {materialUnit}). Stok Anda diprediksi aman untuk bertahan hingga {remainingDays} hari ke depan.</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info card footer with action */}
        <div className="bg-slate-550/10 bg-slate-50 border-t border-slate-205 py-3.5 px-6 flex justify-between items-center text-xs">
          <span className="text-slate-500 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Prediksi dinamis terintegrasi database.
          </span>
          <span className="font-semibold text-slate-700">Safety stock: {safetyStock} {materialUnit}</span>
        </div>
      </div>
    </div>
  );
}
