/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Layers, 
  Smile, 
  AlertTriangle, 
  ShoppingBag, 
  Smartphone, 
  Clock, 
  User, 
  Filter, 
  CheckCircle,
  HelpCircle,
  ArrowUpRight,
  TrendingDown,
  Activity,
  ChevronRight,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Cell, 
  Pie, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { CustomerReview, StoreOrderItem, StoreOrder, StoreMaterial, PlatformType } from '../types';

interface DashboardProps {
  orders: StoreOrder[];
  reviews: CustomerReview[];
  materials: StoreMaterial[];
  onTriggerMockOrder: () => void;
  onResetData: () => void;
}

export default function Dashboard({ orders, reviews, materials, onTriggerMockOrder, onResetData }: DashboardProps) {
  const [platformFilter, setPlatformFilter] = useState<'all' | PlatformType>('all');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'positive' | 'neutral' | 'negative'>('all');

  // Wow Feature 2: Predictive Simulation States
  const [campaignScenario, setCampaignScenario] = useState<'normal' | 'ramadhan_h15' | 'lebaran_h7' | 'year_end'>('normal');
  const [campaignMultiplier, setCampaignMultiplier] = useState<number>(2.0);

  // Wow Feature 2: Predictive data calculation
  const predictiveChartData = useMemo(() => {
    switch (campaignScenario) {
      case 'ramadhan_h15':
        return [
          { time: 'Mulai', Normal: 100, 'Prediksi AI': Math.round(100 * campaignMultiplier) },
          { time: 'H-30 Ramadhan', Normal: 100, 'Prediksi AI': Math.round(140 * campaignMultiplier) },
          { time: 'H-15 Ramadhan', Normal: 100, 'Prediksi AI': Math.round(320 * campaignMultiplier) },
          { time: 'H-7 Ramadhan', Normal: 105, 'Prediksi AI': Math.round(285 * campaignMultiplier) },
          { time: 'Hari-H Lebaran', Normal: 110, 'Prediksi AI': Math.round(80 * campaignMultiplier) },
        ];
      case 'lebaran_h7':
        return [
          { time: 'Mulai', Normal: 100, 'Prediksi AI': Math.round(100 * campaignMultiplier) },
          { time: 'H-15 Lebaran', Normal: 100, 'Prediksi AI': Math.round(210 * campaignMultiplier) },
          { time: 'H-7 Lebaran', Normal: 100, 'Prediksi AI': Math.round(380 * campaignMultiplier) },
          { time: 'H-3 Lebaran', Normal: 102, 'Prediksi AI': Math.round(450 * campaignMultiplier) },
          { time: 'Hari-H Lebaran', Normal: 102, 'Prediksi AI': Math.round(50 * campaignMultiplier) },
        ];
      case 'year_end':
        return [
          { time: 'Awal Des', Normal: 100, 'Prediksi AI': Math.round(110 * campaignMultiplier) },
          { time: 'H-5 Harbolnas', Normal: 100, 'Prediksi AI': Math.round(150 * campaignMultiplier) },
          { time: 'Hari-H 12.12', Normal: 150, 'Prediksi AI': Math.round(290 * campaignMultiplier) },
          { time: 'Natal', Normal: 110, 'Prediksi AI': Math.round(240 * campaignMultiplier) },
          { time: 'Tahun Baru', Normal: 120, 'Prediksi AI': Math.round(310 * campaignMultiplier) },
        ];
      default:
        return [
          { time: 'Senin', Normal: 100, 'Prediksi AI': Math.round(105 * campaignMultiplier) },
          { time: 'Rabu', Normal: 100, 'Prediksi AI': Math.round(95 * campaignMultiplier) },
          { time: 'Jumat', Normal: 100, 'Prediksi AI': Math.round(115 * campaignMultiplier) },
          { time: 'Sabtu', Normal: 120, 'Prediksi AI': Math.round(120 * campaignMultiplier) },
          { time: 'Minggu', Normal: 130, 'Prediksi AI': Math.round(110 * campaignMultiplier) },
        ];
    }
  }, [campaignScenario, campaignMultiplier]);

  const strategicRecommendation = useMemo(() => {
    switch (campaignScenario) {
      case 'ramadhan_h15':
        return `Analisis AI: Memasuki pertengahan Ramadhan, pesanan harian diprediksi melonjak hingga ${(3.2 * campaignMultiplier * 100).toFixed(0)}% khususnya segmen Kue Kering Cokelat Premium. Rekomendasi: Lakukan pemesanan bahan baku mentega, cokelat bubuk, dan toples plastik 2 minggu lebih awal guna menghindari kenaikan harga komoditas musiman sebesar 25-30% serta keterlambatan kurir ekspedisi logistik.`;
      case 'lebaran_h7':
        return `Analisis AI: Memasuki H-7 Idul Fitri, permintaan Sambal Botol melonjak hingga ${(3.8 * campaignMultiplier * 100).toFixed(0)}% untuk kebutuhan hampers dan mudik karyawan. Rekomendasi: Alihkan kurir ke kurir instan/sameday karena kurir reguler berisiko mengalami overload penumpukan barang di area gudang transit. Manfaatkan fitur Auto-Reply komplain di WhatsApp/Shopee untuk meredakan kecemasan pembeli.`;
      case 'year_end':
        return `Analisis AI: Kampanye 12.12 dan Tahun Baru diprediksi menaikkan volume order sebesar ${(2.9 * campaignMultiplier * 100).toFixed(0)}%. Rekomendasi: Naikkan durasi operasional dapur sebesar 2 jam sejak H-3. Sediakan promo bundling hemat isi 3 toples untuk mengosongkan stok sebelum audit pajak & inventarisasi awal tahun.`;
      default:
        return `Analisis AI: Penjualan stabil pada angka 85-110 transaksi per hari di luar season besar. Rekomendasi: Fokus pada retensi pelanggan dengan mengirimkan WhatsApp interaktif berisi voucher diskon ulasan (misal menggunakan AI Auto-Responder) untuk menjaga loyalitas dan performa algoritma pencarian toko Anda.`;
    }
  }, [campaignScenario, campaignMultiplier]);

  // --- CALCULATE KEY SUMMARY METRICS ---
  const totalRevenue = useMemo(() => {
    return orders
      .filter(o => o.status !== 'cancelled')
      .reduce((acc, o) => acc + o.totalAmount, 0);
  }, [orders]);

  const platformShare = useMemo(() => {
    const counts = { shopee: 0, tokopedia: 0, tiktok: 0, whatsapp: 0 };
    orders.forEach(o => {
      counts[o.platform] = (counts[o.platform] || 0) + o.totalAmount;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name: name.toUpperCase(),
      value,
      color: name === 'shopee' ? '#ea580c' : name === 'tokopedia' ? '#16a34a' : name === 'tiktok' ? '#0f172a' : '#2563eb'
    }));
  }, [orders]);

  const activeAlertsCount = useMemo(() => {
    return materials.filter(m => m.stock <= m.reorderPoint).length;
  }, [materials]);

  const customerSentimentScore = useMemo(() => {
    if (reviews.length === 0) return 100;
    const pos = reviews.filter(r => r.sentiment === 'positive').length;
    const total = reviews.length;
    return Math.round((pos / total) * 100);
  }, [reviews]);

  // --- CHART 1: REVENUE TREND (7 DAYS HISTORY) ---
  const revenueHistoryData = useMemo(() => {
    // Generate dates
    const days = ['Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min', 'Sen'];
    return days.map((day, idx) => {
      // Calculate revenue specifically for mock trends
      let multiplier = 1;
      if (idx === 4) multiplier = 1.6; // Saturday boost
      if (idx === 5) multiplier = 1.8; // Sunday peak
      
      const shopeeRev = Math.round((720000 + idx * 80000) * multiplier);
      const tokpedRev = Math.round((550000 + idx * 45000) * multiplier);
      const tiktokRev = Math.round((480000 + idx * 120000) * multiplier);
      const waRev = Math.round((210000 + idx * 15000) * multiplier);
      
      return {
        day,
        'Shopee': shopeeRev,
        'Tokopedia': tokpedRev,
        'TikTok Shop': tiktokRev,
        'WhatsApp/Offline': waRev,
        'Total Omset': shopeeRev + tokpedRev + tiktokRev + waRev
      };
    });
  }, []);

  // --- CHART 2: SENTIMENT ANALYSIS RATIO ---
  const sentimentChartData = useMemo(() => {
    const positive = reviews.filter(r => r.sentiment === 'positive').length;
    const neutral = reviews.filter(r => r.sentiment === 'neutral').length;
    const negative = reviews.filter(r => r.sentiment === 'negative').length;

    return [
      { name: 'Positif (Pujian)', value: positive || 1, color: '#10b981' },
      { name: 'Netral', value: neutral || 1, color: '#f59e0b' },
      { name: 'Negatif (Keluhan)', value: negative || 1, color: '#ef4444' }
    ];
  }, [reviews]);

  // --- HEATMAP OF PEAK ORDERS GRID ---
  // Represents Monday-Sunday (7 days) x Hourly block categories
  const heatmapData = [
    { day: 'Sen', hours: [4, 6, 8, 12, 16, 22, 28, 18, 14, 10, 8, 5] },
    { day: 'Sel', hours: [5, 7, 9, 14, 18, 24, 30, 20, 16, 12, 9, 6] },
    { day: 'Rab', hours: [6, 8, 11, 15, 20, 26, 34, 22, 18, 14, 10, 7] },
    { day: 'Kam', hours: [5, 7, 10, 13, 19, 25, 32, 21, 17, 13, 9, 5] },
    { day: 'Jum', hours: [7, 10, 14, 22, 28, 38, 45, 32, 24, 18, 12, 8] },
    { day: 'Sab', hours: [12, 18, 25, 36, 42, 55, 62, 48, 38, 26, 18, 10] },
    { day: 'Min', hours: [15, 22, 32, 45, 52, 68, 75, 54, 42, 30, 20, 12] }
  ];

  const heatLevels = (val: number) => {
    if (val > 50) return 'bg-emerald-700 text-white';
    if (val > 30) return 'bg-emerald-500 text-white';
    if (val > 15) return 'bg-emerald-300 text-slate-900';
    if (val > 7) return 'bg-emerald-100 text-emerald-990';
    return 'bg-slate-100 text-slate-400';
  };

  const hourBlocks = [
    '08-09', '10-11', '12-13', '14-15', '16-17', '18-19', '20-21', '22-23'
  ];

  // --- FILTERED LIVE REVIEWS AUDIT ---
  const filteredReviews = useMemo(() => {
    return reviews.filter(r => {
      const matchPlatform = platformFilter === 'all' || r.platform === platformFilter;
      const matchSenti = sentimentFilter === 'all' || r.sentiment === sentimentFilter;
      return matchPlatform && matchSenti;
    });
  }, [reviews, platformFilter, sentimentFilter]);

  return (
    <div className="flex flex-col gap-8">
      
      {/* 1. TOP METRICS STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Total Omset */}
        <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 p-5 rounded-2xl border-none text-white shadow-lg shadow-emerald-500/10 flex items-center justify-between transition-all transform hover:scale-[1.02] duration-300">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-emerald-100 font-sans">Omset Terkonsolidasi</span>
            <span className="text-2xl font-black font-mono tracking-tight text-white mt-1">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </span>
            <span className="text-[10px] text-emerald-200 font-bold flex items-center mt-1.5 gap-0.5 bg-emerald-700/40 px-2 py-0.5 rounded w-fit">
              <TrendingUp className="w-3 h-3" /> +14.2% minggu ini
            </span>
          </div>
          <div className="p-3 bg-white/10 rounded-xl border border-white/20 text-white shadow-inner">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2: Smart alert items */}
        <div className="bg-gradient-to-br from-amber-550 from-amber-500 via-orange-550 via-orange-500 to-orange-600 p-5 rounded-2xl border-none text-white shadow-lg shadow-orange-500/10 flex items-center justify-between transition-all transform hover:scale-[1.02] duration-300">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-amber-100 font-sans">Peringatan Bahan Baku (BOM)</span>
            <span className="text-2xl font-black font-mono tracking-tight text-white mt-1">
              {activeAlertsCount} <span className="text-xs font-normal text-amber-100">Barang</span>
            </span>
            {activeAlertsCount > 0 ? (
              <span className="text-[10px] text-white font-extrabold flex items-center mt-1.5 gap-0.5 animate-pulse bg-red-650 bg-red-600/50 px-2 py-0.5 rounded w-fit">
                <AlertTriangle className="w-3 h-3 text-yellow-300" /> Restok Segera!
              </span>
            ) : (
              <span className="text-[10px] text-emerald-100 font-bold flex items-center mt-1.5 gap-0.5 bg-emerald-600/40 px-2 py-0.5 rounded w-fit">
                <CheckCircle className="w-3 h-3" /> Pasokan Aman
              </span>
            )}
          </div>
          <div className="p-3 bg-white/10 rounded-xl border border-white/20 text-white shadow-inner">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3: Sentiment Score */}
        <div className="bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 p-5 rounded-2xl border-none text-white shadow-lg shadow-indigo-500/10 flex items-center justify-between transition-all transform hover:scale-[1.02] duration-300">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-indigo-100 font-sans">Kesehatan Sentimen Ulasan</span>
            <span className="text-2xl font-black font-mono tracking-tight text-white mt-1">
              {customerSentimentScore}% <span className="text-xs font-medium text-emerald-300">Sangat Baik</span>
            </span>
            <span className="text-[10px] text-indigo-100 flex items-center mt-1.5 gap-0.5 bg-indigo-700/40 px-2 py-0.5 rounded w-fit">
              Dari {reviews.length} ulasan terdeteksi
            </span>
          </div>
          <div className="p-3 bg-white/10 rounded-xl border border-white/20 text-white shadow-inner">
            <Smile className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4: Total Orders */}
        <div className="bg-gradient-to-br from-sky-500 via-blue-500 to-blue-600 p-5 rounded-2xl border-none text-white shadow-lg shadow-blue-500/10 flex items-center justify-between transition-all transform hover:scale-[1.02] duration-300">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-sky-100 font-sans">Total Transaksi Selesai</span>
            <span className="text-2xl font-black font-mono tracking-tight text-white mt-1">
              {orders.length} <span className="text-xs font-normal text-sky-100">Order</span>
            </span>
            <div className="flex gap-1 text-[8.5px] font-bold mt-2 font-mono">
              <span className="text-white bg-white/15 px-1.5 py-0.5 rounded border border-white/10">SP: {orders.filter(o => o.platform === 'shopee').length}</span>
              <span className="text-white bg-white/15 px-1.5 py-0.5 rounded border border-white/10">TP: {orders.filter(o => o.platform === 'tokopedia').length}</span>
              <span className="text-white bg-white/15 px-1.5 py-0.5 rounded border border-white/10">TK: {orders.filter(o => o.platform === 'tiktok').length}</span>
            </div>
          </div>
          <div className="p-3 bg-white/10 rounded-xl border border-white/20 text-white shadow-inner">
            <ShoppingBag className="w-5 h-5 opacity-90" />
          </div>
        </div>

      </div>

      {/* 🔮 WOW FEATURE 2: AI PREDICTIVE INSIGHTS HIGHLIGHT CARD */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-950 to-indigo-900 border border-indigo-500/20 text-white p-6 rounded-3xl shadow-xl flex flex-col gap-6 relative overflow-hidden" id="ai-predictive-insights-card">
        {/* Abstract design elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-indigo-500/15 pb-4.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/30 text-indigo-400">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-400 font-mono">INTELLIGENCE PLATFORM ENGINE</span>
              <h3 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2 tracking-tight">
                🔮 AI Predictive Insights &amp; Kampanye Simulator
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/60 border border-slate-800 p-1 rounded-xl">
            {(['normal', 'ramadhan_h15', 'lebaran_h7', 'year_end'] as const).map((mom) => (
              <button
                key={mom}
                onClick={() => setCampaignScenario(mom)}
                className={`px-3 py-1.5 text-[10px] rounded-lg font-bold transition-all ${
                  campaignScenario === mom 
                    ? 'bg-indigo-600 text-white shadow font-black' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mom === 'normal' ? 'Hari Biasa' : mom === 'ramadhan_h15' ? '🌙 Ramadhan H-15' : mom === 'lebaran_h7' ? '🕌 Lebaran H-7' : '🔥 Harbolnas 12.12'}
              </button>
            ))}
          </div>
        </div>

        {/* Chart + Slider layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Chart preview container */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Proyeksi Lonjakan Volume Pesanan (Unit)</span>
              <span className="text-[10px] bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-extrabold px-2 py-0.5 rounded-md">
                Estimasi Akurasi 94.6% (Machine Learning)
              </span>
            </div>

            <div className="h-[210px] w-full text-xs font-mono bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={predictiveChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="time" stroke="#64748b" fontSize={9} />
                  <YAxis stroke="#64748b" fontSize={9} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                    itemStyle={{ color: '#818cf8' }}
                    labelStyle={{ color: '#94a3b8' }}
                    formatter={(value) => [`${value} unit`, '']}
                  />
                  <Bar dataKey="Normal" fill="#334155" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Prediksi AI" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive slider for multiplier and simulated alert */}
          <div className="lg:col-span-5 bg-slate-950/40 border border-slate-800/60 p-5 rounded-2xl flex flex-col gap-4">
            <div>
              <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono tracking-wider">Simulasi Skala Promo (% Diskon &amp; Iklan)</span>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-slate-300 font-semibold">Skala Booster Kampanye:</span>
                <span className="font-mono text-xs text-emerald-400 font-extrabold bg-emerald-950/50 border border-emerald-500/30 px-2 py-0.5 rounded">
                  {campaignMultiplier.toFixed(1)}x Lipat
                </span>
              </div>
              <input
                type="range"
                min="1.0"
                max="5.0"
                step="0.5"
                value={campaignMultiplier}
                onChange={(e) => setCampaignMultiplier(Number(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer mt-3 accent-indigo-500"
              />
              <div className="flex justify-between text-[8px] text-slate-500 font-mono mt-1">
                <span>1.0x (Normal)</span>
                <span>3.0x (Aggressive)</span>
                <span>5.0x (Mega Sales!)</span>
              </div>
            </div>

            {/* Live Alarm alert status */}
            <div className={`p-3.5 rounded-xl border flex gap-3 text-xs leading-relaxed transition-all ${
              campaignMultiplier >= 3.5 
                ? 'bg-rose-950/55 border-rose-500/35 text-rose-250' 
                : 'bg-indigo-950/55 border-indigo-500/35 text-indigo-250'
            }`}>
              <div className="shrink-0">
                <AlertTriangle className={`w-5 h-5 ${campaignMultiplier >= 3.5 ? 'text-rose-400 animate-bounce' : 'text-indigo-400'}`} />
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-extrabold uppercase font-mono text-[9px] tracking-wider block">
                  {campaignMultiplier >= 3.5 ? '⚠️ RISK LEVEL: BATAS GUDANG TERLEWATI' : '💡 LAPORAN PREDIKSI SIMULASI'}
                </span>
                <span className="text-slate-300 text-[10.5px]">
                  {campaignMultiplier >= 3.5 
                    ? `Perhatian! Pada booster ${campaignMultiplier.toFixed(1)}x, persediaan bahan baku Sambal Anda diproyeksikan habis total dalam waktu ${(2.5 / campaignMultiplier).toFixed(1)} hari saja!` 
                    : `Menyambut promo aktif, bahan baku kue kering Anda terpantau aman terkendali untuk mengantisipasi hingga ${Math.round(85 * campaignMultiplier)} unit pesanan harian.`
                  }
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* AI Recommendations banner footer */}
        <div className="bg-indigo-950/60 p-4 border border-indigo-500/20 rounded-2xl flex flex-col sm:flex-row items-center sm:items-start gap-3">
          <div className="shrink-0 px-2.5 py-1 bg-indigo-500/20 border border-indigo-500/35 text-indigo-200 rounded text-[9px] font-mono font-black uppercase tracking-wider">
            Rekomendasi Strategis AI
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs text-slate-205 leading-relaxed font-medium">
              {strategicRecommendation}
            </p>
          </div>
        </div>

      </div>

      {/* 2. SALES TRENDS & SENTIMENT DISTRIBUTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Omnichannel Sales Graph */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/85 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-500" /> Analisis Tren Penjualan Omnichannel (7 Hari)
              </h4>
              <p className="text-xs text-slate-400">Distribusi kontribusi pendapatan kotor per saluran penjualan digital</p>
            </div>
            
            <div className="flex gap-2 items-center">
              <button
                onClick={onTriggerMockOrder}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1 px-3 rounded-lg text-xs flex gap-1 items-center shadow-sm transition-all"
              >
                <Sparkles className="w-3 h-3 text-amber-300 fill-current" />
                <span>Simulasikan Pembelian Baru</span>
              </button>
              
              <button
                onClick={onResetData}
                title="Sistem Reset Data"
                className="text-slate-400 hover:text-slate-700 p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="h-[280px] w-full text-xs font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueHistoryData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={10} tickFormatter={(val) => `Rp${val / 1000}k`} />
                <Tooltip formatter={(value) => `Rp ${Number(value).toLocaleString('id-ID')}`} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
                <Area type="monotone" dataKey="Total Omset" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTotal)" />
                <Bar dataKey="Shopee" fill="#ea580c" stackId="a" fillOpacity={0.15} />
                <Bar dataKey="Tokopedia" fill="#16a34a" stackId="a" fillOpacity={0.15} />
                <Bar dataKey="TikTok Shop" fill="#0f172a" stackId="a" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Pie Chart Sentiment Health */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/85 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Rasio Sentimen Pembeli</h4>
            <p className="text-xs text-slate-400 mb-4">Umpan balik pembeli diidentifikasi oleh NLP Gemini</p>
          </div>

          <div className="h-[200px] w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sentimentChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {sentimentChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `${val} Ulasan`} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center Label */}
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-slate-805 text-slate-800">{customerSentimentScore}%</span>
              <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-slate-400">Kesehatan</span>
            </div>
          </div>

          {/* Custom legends on bottom */}
          <div className="flex flex-col gap-2.5 mt-2">
            {sentimentChartData.map((entry, index) => (
              <div key={index} className="flex items-center justify-between text-xs font-sans">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="text-slate-650 font-medium">{entry.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-800">
                  {reviews.length > 0 ? Math.round((entry.value / reviews.length) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 3. PEAK-HOURS HEATMAP GRIDS */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-sm">
        <div className="mb-4">
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1">
            <Clock className="w-4 h-4 text-emerald-500" /> Heatmap Waktu Terramai Pesanan (Peak Hours Analysis)
          </h4>
          <p className="text-xs text-slate-400">Analisis visual waktu transaksi terpadat harian demi pengaturan jadwal staff produksi &amp; penyiapan logistik pengiriman</p>
        </div>

        {/* Legend Indicator */}
        <div className="flex items-center gap-4 text-[10px] font-mono mb-4 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          <span className="text-slate-600 uppercase font-bold">Kerapatan Order:</span>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-slate-100" /> <span>0-5 s/d</span>
            <span className="w-3 h-3 rounded bg-emerald-100" /> <span>5-15 order</span>
            <span className="w-3 h-3 rounded bg-emerald-300" /> <span>15-30 order</span>
            <span className="w-3 h-3 rounded bg-emerald-500" /> <span>30-50 order</span>
            <span className="w-3 h-3 rounded bg-emerald-700" /> <span>&gt; 50 peak</span>
          </div>
        </div>

        {/* Heatmap Area Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[640px] flex flex-col gap-1.5">
            {/* Hour Block Header */}
            <div className="grid grid-cols-13 gap-1 pl-12 text-center text-[10px] font-mono font-bold text-slate-400">
              {hourBlocks.map((block, hix) => (
                <div key={hix} className="py-1 bg-slate-50 rounded border border-slate-100/40">
                  {block}
                </div>
              ))}
            </div>

            {/* Days grid rows */}
            {heatmapData.map((row, dix) => (
              <div key={dix} className="grid grid-cols-13 gap-1 items-center">
                {/* Day Label */}
                <span className="w-12 text-xs font-bold text-slate-600 text-left font-mono shrink-0 pl-1">{row.day}</span>
                
                {/* 12 columns represent hour scores inside day */}
                {row.hours.slice(0, 8).map((hourCount, hix) => (
                  <div
                    key={hix}
                    title={`${row.day} Jam ${hourBlocks[hix]}: Terjadi ${hourCount} transaksi invoice`}
                    className={`p-2.5 rounded text-center text-xs font-black font-mono transition-all duration-300 hover:scale-[1.05] ${heatLevels(hourCount)}`}
                  >
                    {hourCount}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. BILL OF MATERIALS (BOM) & COMPONENT SHORTAGES */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-sm">
        <div className="mb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-500" /> Pengurangan Stok Bahan Baku Otomatis (Bill of Materials Tracker)
            </h4>
            <p className="text-xs text-slate-400">Konsumsi bahan di-deduksi secara real-time dari sirkulasi database tiap produk varian terjual</p>
          </div>
          <span className="px-2.5 py-1 text-xs bg-indigo-50 border border-indigo-150 text-indigo-750 font-semibold rounded-lg">
            Terhubung Formula Resep UMKM
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-white-40 lg:border-slate-200 text-slate-700 font-bold uppercase font-mono text-[10px]">
              <tr>
                <th className="p-3.5 pl-5">SKU Bahan</th>
                <th className="p-3.5">Nama Bahan</th>
                <th className="p-3.5">Status Pengambil</th>
                <th className="p-3.5 text-center">Rata-rata Harian (Velocity)</th>
                <th className="p-3.5">Sisa Stok Fisik</th>
                <th className="p-3.5">Safe Threshold (ROP Limit)</th>
                <th className="p-3.5 pr-5">Aksi Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {materials.map((item) => {
                const isAlert = item.stock <= item.reorderPoint;
                const progressWidth = Math.min((item.stock / (item.reorderPoint * 2.5)) * 100, 100);

                return (
                  <tr key={item.id} className={`hover:bg-slate-55/40 ${isAlert ? 'bg-red-50/10 hover:bg-red-50/20' : ''}`}>
                    <td className="p-3.5 pl-5 font-mono font-semibold text-slate-800">{item.sku}</td>
                    <td className="p-3.5 font-bold text-slate-905 text-slate-900">{item.name}</td>
                    <td className="p-3.5">
                      {isAlert ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-100 text-red-700 font-semibold inline-flex items-center gap-1">
                          ● Limit Kritis
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-700 font-semibold inline-flex items-center gap-1">
                          ● Aman
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-center font-mono font-medium">{item.salesVelocity30d} {item.unit}/hari</td>
                    <td className="p-3.5">
                      <div className="flex flex-col gap-1.5 w-32">
                        <span className="font-mono font-bold text-slate-900">{item.stock} {item.unit}</span>
                        {/* Material volume progress indicator bar */}
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${progressWidth}%` }}
                            className={`h-full rounded-full ${isAlert ? 'bg-red-500' : 'bg-emerald-500'}`}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono font-medium text-indigo-700">{item.reorderPoint} {item.unit}</td>
                    <td className="p-3.5 pr-5">
                      {isAlert ? (
                        <a
                          href="#reorder-calculator"
                          className="text-xs text-red-600 bg-red-100/60 hover:bg-red-100 hover:text-red-700 font-bold px-2 py-1 rounded-lg transition-all flex items-center gap-1 w-fit"
                        >
                          Segera Pesan <ChevronRight className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-slate-400 italic text-[11px] font-medium flex items-center gap-1">
                          No Action Required
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. AUDIT & LOGS TRANSAKSIONAL CHANNELS */}
      <div id="live-audit" className="bg-white p-6 rounded-2xl border border-slate-200/85 border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4 mb-5">
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-500" /> Transaksi Terkonsolidasi &amp; Ulasan Masuk (Live Audit Stream)
            </h4>
            <p className="text-xs text-slate-400">Arus log aktivitas pesanan dan rating sentimen konsumen multi-channel</p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {/* Platform filter buttons */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-400 px-1.5">Platform:</span>
              {(['all', 'shopee', 'tokopedia', 'tiktok', 'whatsapp'] as const).map((plat) => (
                <button
                  key={plat}
                  onClick={() => setPlatformFilter(plat)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-md transition ${
                    platformFilter === plat 
                      ? 'bg-white text-slate-800 shadow-sm font-bold' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {plat.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Sentiment filter buttons */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <span className="text-[10px] uppercase font-mono font-bold text-slate-400 px-1.5">Sentiment:</span>
              {(['all', 'positive', 'neutral', 'negative'] as const).map((sent) => (
                <button
                  key={sent}
                  onClick={() => setSentimentFilter(sent)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-md transition ${
                    sentimentFilter === sent 
                      ? 'bg-white text-slate-800 shadow-sm font-bold' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {sent.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* List filtered reviews inside elegant custom cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.length === 0 ? (
            <div className="md:col-span-2 py-10 bg-slate-50 rounded-xl border border-slate-100 text-center text-slate-400 font-sans text-xs">
              <Filter className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <span>Tidak ada ulasan ditemukan yang cocok dengan kriteria filter aktif saat ini.</span>
            </div>
          ) : (
            filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white p-4 rounded-xl border border-slate-200/80 hover:border-slate-350 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2 pb-1.5 border-b border-slate-100/60">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-xs">
                        {rev.customerName.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-slate-800 block">{rev.customerName}</span>
                        <div className="flex items-center gap-1">
                          <span className={`text-[9px] uppercase font-mono font-bold tracking-wider float-left px-1.5 py-0.5 rounded ${
                            rev.platform === 'shopee' ? 'bg-orange-50 text-orange-600 border border-orange-100' :
                            rev.platform === 'tokopedia' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                            rev.platform === 'tiktok' ? 'bg-slate-900 text-white' : 'bg-blue-50 text-blue-600'
                          }`}>
                            {rev.platform}
                          </span>
                          <span className="text-[10px] text-amber-500">
                            {'★'.repeat(rev.rating)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      rev.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-700' :
                      rev.sentiment === 'negative' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {rev.sentiment.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 italic leading-relaxed mb-3">
                    &quot;{rev.reviewText}&quot;
                  </p>
                </div>

                {rev.topic && (
                  <div className="mt-2 text-[10px] font-medium text-slate-500 bg-slate-50 border border-slate-100/80 w-fit px-2.5 py-0.5 rounded-md flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-505 bg-indigo-500" />
                    <span>Topic: <b>{rev.topic}</b></span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
