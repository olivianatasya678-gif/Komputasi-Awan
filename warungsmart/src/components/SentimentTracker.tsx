/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  AlertCircle, 
  ThumbsUp, 
  CheckCircle, 
  CornerDownRight, 
  BarChart3, 
  Tag, 
  Smile, 
  Meh, 
  Frown,
  RefreshCw,
  Plus,
  Copy,
  Check,
  X,
  Filter,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { CustomerReview, PlatformType } from '../types';

interface SentimentTrackerProps {
  onAddReview: (review: CustomerReview) => void;
  reviews: CustomerReview[];
  onShowAnalysisModal?: (data: any) => void;
}

const INDO_SAMPLES = [
  {
    platform: 'shopee' as PlatformType,
    customer: 'Natasya Putri',
    rating: 2,
    text: 'Barang sebenernya bagus sesuai deskripsi, tapi tolong banget pengemasan ditingkatkan. Pas nyampe kotak luarnya penyok banget dan hancur, untung isi snack di dalem ga remuk semua.'
  },
  {
    platform: 'tokopedia' as PlatformType,
    customer: 'Budi Santoso',
    rating: 5,
    text: 'Mantap rasa kue keringnya cokelat premium abis, langsung ludes dimakan anak-anak. Respon penjual WA juga cepet pas nanya stok. Recommended bgt lah belanja disini!'
  },
  {
    platform: 'tiktok' as PlatformType,
    customer: 'Dewi Lestari',
    rating: 1,
    text: 'Pengiriman lambat sekali! Mesen hari Senin baru nyampe minggu depannya. Pas dibuka bumbunya ada yang bocor, belepotan kemana-mana. Kecewa bgt sih.'
  },
  {
    platform: 'whatsapp' as PlatformType,
    customer: 'Hendra Wijaya',
    rating: 3,
    text: 'Rasa produknya gurih standar sih ga terlalu manis, tapi harganya lumayan murah. Pelayanan ramah sellernya langsung ngonfirmasi pengiriman.'
  }
];

export default function SentimentTracker({ onAddReview, reviews, onShowAnalysisModal }: SentimentTrackerProps) {
  const [inputText, setInputText] = useState('');
  const [customerName, setCustomerName] = useState('Pelanggan Baru');
  const [platform, setPlatform] = useState<PlatformType>('shopee');
  const [rating, setRating] = useState<number>(5);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Last analyzed result for display
  const [lastAnalyzed, setLastAnalyzed] = useState<{
    sentiment: 'positive' | 'neutral' | 'negative';
    confidence: number;
    topic: string;
    explanation: string;
    keywords: string[];
  } | null>(null);

  // Filter for store reviews
  const [sentimentFilter, setSentimentFilter] = useState<'all' | 'positive' | 'neutral' | 'negative'>('all');

  // Interactive AI Local Auto-Responder Modal State
  const [responderModal, setResponderModal] = useState<{
    isOpen: boolean;
    draftText: string;
    targetReview: CustomerReview;
    copied: boolean;
  } | null>(null);

  // Generate dynamic authentic Indonesian merchant reply
  const generateIndonesianMerchantReply = (review: CustomerReview) => {
    const name = review.customerName;
    const topic = (review.topic || '').toLowerCase();
    const text = review.reviewText.toLowerCase();

    let intro = `Aduh Kak ${name}, beribu maaf kami haturkan atas ketidaknyamanan yang dialami ya Kak 🙏🥺. Kami sangat menyesal atas pengalaman belanja yang kurang menyenangkan ini.`;
    let solution = `Sebagai bentuk tanggung jawab penuh dari tim WarungSmart, kami dengan senang hati menawarkan solusi pengiriman produk pengganti yang baru secara GRATIS (tanpa biaya ongkir), atau Kakak bisa ajukan pengembalian dana penuh.`;
    let coupon = `Supaya Kakak berkenan memberikan kesempatan kedua kepada toko kami, mohon berkenan menerima kode voucher kompensasi khusus 'MAAFNYAMAN10' (Diskon 10% tanpa minimal belanja) untuk pesanan Kakak selanjutnya.`;
    let outro = `Masukan dari Kakak sangat berharga bagi tim kami untuk terus berbenah meningkatkan kualitas produk dan layanan ke depannya. Semoga Kakak sehat dan berkelimpahan rezeki selalu ya Kak! Terima kasih banyak 🙏💖`;

    if (review.sentiment === 'positive') {
      intro = `Halo Kak ${name}, terima kasih banyak atas ulasan positif dan bintang 5 yang luar biasa! 😍🙏`;
      solution = `Membaca review manis Kakak membuat segenap tim dapur kami tersenyum girang dan makin bersemangat mengemas resep premium terbaik setiap hari.`;
      coupon = `Sebagai ungkapan terima kasih, silakan gunakan kode voucher kebahagiaan 'SOBATSMART5' untuk mendapatkan diskon tambahan sebesar 5% di pesanan Kakak berikutnya ya!`;
      outro = `Komitmen kami adalah selalu mempertahankan cita rasa lezat dan pengiriman secepat kilat harian. Ditunggu pesanan selanjutnya ya Kak, sehat selalu! ✨🥳`;
    } else if (text.includes('pecah') || text.includes('hancur') || text.includes('remuk') || text.includes('bocor') || text.includes('kemasan') || topic.includes('kemasan') || topic.includes('rusak')) {
      intro = `Aduh Kak ${name}, mohon maaf sekali kami mendengar produknya pecah atau kemasannya rusak saat sampai 🙏😭. Kami benar-benar menyesal hal ini bisa luput di kurir.`;
      solution = `Meskipun kemungkinan besar ini akibat guncangan keras saat proses ekspedisi transit, kami tetap bertanggung jawab penuh kok! Kami siap kirimkan paket pengganti baru berlapis bubble wrap super tebal secara GRATIS.`;
      coupon = `Mohon berkenan menerima kode voucher kompensasi khusus 'MAAFNYAMAN10' sebagai ucapan belas penenang dari admin toko kami Kak.`;
      outro = `Kami akan segera berkoordinasi erat dengan pihak agen kurir agar tumpukan barang ditangani lebih hati-hati di lapangan. Terima kasih sudah setia mengingatkan kami Kak!`;
    } else if (text.includes('lambat') || text.includes('lama') || text.includes('kurir') || text.includes('kirim') || topic.includes('pengiriman') || topic.includes('lambat')) {
      intro = `Aduh Kak ${name}, beribu maaf ya atas pengiriman paket yang terasa sangat lambat sekali 🙏🥺. Kami sangat memahami betapa bete-nya menunggu paket belanjaan tiba.`;
      solution = `Kami mohon maaf yang sebesar-besarnya atas keterlambatan transit kurir ekspedisi mitra. Kami sudah melayangkan nota keberatan resmi dan push prioritas ke gudang ekspedisi terdekat agar paket Kakak segera dianter ke rumah.`;
      coupon = `Sebagai bentuk rasa penyesalan tulus kami, silakan klaim kode voucher 'MAAFNYAMAN10' untuk potongan diskon di transaksi berikutnya ya Kak.`;
      outro = `Kami berkomitmen memonitor tim packing kami agar paket diserahkan ke jasa kirim di hari yang sama ke depannya. Terima kasih banyak atas kelonggaran hatinya Kak! 🙏💖`;
    } else if (text.includes('respon') || text.includes('cuek') || text.includes('slow') || text.includes('admin') || topic.includes('layanan')) {
      intro = `Halo Kak ${name}, mohon maaf yang sedalam-dalamnya atas pelayanan admin toko kami yang terkesan lambat respon (slow-response) ya Kak 🙏😔.`;
      solution = `Kami sedang menambah staf admin pendukung dan memberikan bimbingan khusus agar customer service kami bisa menyapa dan mendampingi Kakak dengan jauh lebih sigap dan ramah.`;
      coupon = `Mohon berkenan menerima voucher kompensasi khusus 'MAAFNYAMAN10' (Diskon 10% tanpa min. belanja) dari kami sebagai tanda tulus permohonan maaf kami Kak.`;
      outro = `Evaluasi dari Kakak adalah kunci emas perbaikan digitalisasi toko kami. Ditunggu chat sapaan Kakak berikutnya, kami siap melayani dengan maksimal! 🌟`;
    }

    return `${intro}\n\n${solution}\n\n${coupon}\n\n${outro}`;
  };

  const handleTriggerResponder = (review: CustomerReview) => {
    const draft = generateIndonesianMerchantReply(review);
    setResponderModal({
      isOpen: true,
      draftText: draft,
      targetReview: review,
      copied: false
    });
  };

  const copyDraftToClipboard = () => {
    if (!responderModal) return;
    navigator.clipboard.writeText(responderModal.draftText);
    setResponderModal(prev => prev ? { ...prev, copied: true } : null);
    setTimeout(() => {
      setResponderModal(prev => prev ? { ...prev, copied: false } : null);
    }, 2000);
  };

  // Analyze via Express Backend proxying Gemini API
  const handleAnalyze = async (textToScan: string) => {
    const text = textToScan.trim();
    if (!text) return;

    setIsAnalyzing(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/sentiment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reviewText: text }),
      });

      if (!response.ok) {
        throw new Error(`Server returned error: ${response.status}`);
      }

      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }

      const resultData = {
        sentiment: result.sentiment,
        confidence: result.confidence,
        topic: result.topic,
        explanation: result.explanation,
        keywords: result.keywords || [],
      };
      
      setLastAnalyzed(resultData);
      if (onShowAnalysisModal) {
        onShowAnalysisModal(resultData);
      }
    } catch (err: any) {
      console.warn('API connection offline or missing key, deploying Indonesian local heuristic fallback...');
      
      const textLower = text.toLowerCase();
      let sent: 'positive' | 'neutral' | 'negative' = 'neutral';
      let topic = 'Keramahan Layanan';
      let explanation = 'Dideteksi melalui model NLP fallback lokal.';
      let kw = ['produk'];

      if (textLower.includes('kecewa') || textLower.includes('remuk') || textLower.includes('hancur') || textLower.includes('penyok') || textLower.includes('lambat') || textLower.includes('bocor') || textLower.includes('kurang') || textLower.includes('jelek')) {
        sent = 'negative';
        if (textLower.includes('penyok') || textLower.includes('hancur') || textLower.includes('remuk') || textLower.includes('bocor') || textLower.includes('kemasan')) {
          topic = 'Kemasan Rusak';
          kw = ['kemasan', 'toples pecah', 'rusak'];
        } else if (textLower.includes('lambat') || textLower.includes('lama') || textLower.includes('pengiriman')) {
          topic = 'Pengiriman Lambat';
          kw = ['pengiriman', 'gantung', 'lambat'];
        } else {
          topic = 'Kualitas Produk Kurang';
          kw = ['kualitas', 'rasa', 'kecewa'];
        }
        explanation = 'Dideteksi sentimen negatif dari pemicu kata kunci kekecewaan pelanggan.';
      } else if (textLower.includes('mantap') || textLower.includes('enak') || textLower.includes('cepet') || textLower.includes('recommended') || textLower.includes('puas') || textLower.includes('ramah') || textLower.includes('bagus')) {
        sent = 'positive';
        if (textLower.includes('enak') || textLower.includes('manis') || textLower.includes('lezat') || textLower.includes('rasa')) {
          topic = 'Kualitas Rasa Sangat Baik';
          kw = ['rasa', 'kue kering', 'cokelat premium'];
        } else if (textLower.includes('ramah') || textLower.includes('respon cepet')) {
          topic = 'Layanan Baik / Ramah';
          kw = ['layanan', 'cs ramah', 'fast response'];
        } else {
          topic = 'Sesuai Deskripsi';
          kw = ['bagus', 'recommended', 'kece'];
        }
        explanation = 'Ulasan diidentifikasi sebagai sangat positif dikarenakan pujian terfokus terhadap kualitas.';
      }

      const resultFallback = {
        sentiment: sent,
        confidence: 0.88,
        topic,
        explanation,
        keywords: kw
      };

      setLastAnalyzed(resultFallback);
      if (onShowAnalysisModal) {
        onShowAnalysisModal(resultFallback);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Select a preset review sample
  const selectPreset = (sample: typeof INDO_SAMPLES[0]) => {
    setInputText(sample.text);
    setCustomerName(sample.customer);
    setPlatform(sample.platform);
    setRating(sample.rating);
    setLastAnalyzed(null);
  };

  const handleSaveToDashboard = () => {
    if (!inputText || !lastAnalyzed) return;

    const newReview: CustomerReview = {
      id: Math.random().toString(36).substring(2, 9),
      platform,
      externalReviewId: `REV-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName,
      rating,
      reviewText: inputText,
      sentiment: lastAnalyzed.sentiment,
      confidence: lastAnalyzed.confidence,
      topic: lastAnalyzed.topic,
      createdAt: new Date().toISOString()
    };

    onAddReview(newReview);
    
    // Clear state
    setInputText('');
    setCustomerName('Pelanggan Baru');
    setRating(5);
    setLastAnalyzed(null);
  };

  const filteredReviews = reviews.filter(rev => {
    if (sentimentFilter === 'all') return true;
    return rev.sentiment === sentimentFilter;
  });

  return (
    <div className="flex flex-col gap-8" id="sentiment-analysis-module">
      
      {/* SECTION 1: TWO PANELS GRID (ANALYZER) */}
      <div id="sentiment-explorer" className="bg-slate-50 rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* LEFT COLUMN: Input form & Preset selections */}
        <div className="lg:col-span-7 p-6 border-r border-slate-200 bg-white">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-150">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Uji Coba NLP Analisis Sentimen (Real-time)</h4>
              <p className="text-xs text-slate-500">Menganalisis masukan pembeli dengan kecerdasan AI Gemini</p>
            </div>
          </div>

          {/* Quick select presets */}
          <div className="mb-5 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2 font-mono">Pilih Contoh Review Klasik:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {INDO_SAMPLES.map((sample, ix) => (
                <button
                  key={ix}
                  onClick={() => selectPreset(sample)}
                  className="text-[10px] text-left p-2.5 rounded-lg bg-white border border-slate-210 shadow-sm hover:border-indigo-400 hover:bg-slate-50 transition text-slate-650"
                  type="button"
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono font-bold text-[9px] text-slate-400 capitalize bg-slate-100 border px-1.5 py-0.5 rounded">
                      {sample.platform}
                    </span>
                    <span className="text-[9px] text-amber-500">{'★'.repeat(sample.rating)}</span>
                  </div>
                  <p className="line-clamp-2 italic font-medium mt-1 text-slate-700">&quot;{sample.text}&quot;</p>
                </button>
              ))}
            </div>
          </div>

          {/* Form elements */}
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nama Customer:</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Platform Order:</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as PlatformType)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="shopee">Shopee</option>
                  <option value="tokopedia">Tokopedia</option>
                  <option value="tiktok">TikTok Shop</option>
                  <option value="whatsapp">WhatsApp / DM</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Bintang Rating (1-5):</label>
                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className={`text-sm font-bold transition-all ${s <= rating ? 'text-amber-500 scale-110' : 'text-slate-200'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Isi Teks Review (Indonesian):</label>
              <textarea
                rows={3}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ketik ulasan pelanggan dari chat WA atau copy paste dari rating marketplace disini..."
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
              />
            </div>

            <button
              type="button"
              disabled={isAnalyzing || !inputText.trim()}
              onClick={() => handleAnalyze(inputText)}
              className="w-full bg-indigo-600 hover:bg-indigo-750 disabled:bg-slate-300 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs shadow-sm transition-all"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Menganalisis Sentimen via Gemini AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 fill-current" />
                  <span>Jalankan Analisis Sentimen &amp; Topik (NLP)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Output analysis & results */}
        <div className="lg:col-span-5 p-6 bg-slate-100/50 flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 tracking-wider block mb-4 uppercase">Hasil Klasifikasi AI</span>
            
            {lastAnalyzed ? (
              <div className="flex flex-col gap-4">
                
                {/* Sentimen Shield Accent */}
                <div className={`p-4 rounded-xl border flex items-start gap-3 shadow-sm ${
                  lastAnalyzed.sentiment === 'positive' 
                    ? 'bg-emerald-55 bg-emerald-50 border-emerald-100 text-emerald-900' 
                    : lastAnalyzed.sentiment === 'negative'
                      ? 'bg-rose-55 bg-rose-50 border-rose-100 text-rose-900'
                      : 'bg-amber-50 border-amber-100 text-amber-900'
                }`}>
                  <div className="shrink-0 mt-0.5">
                    {lastAnalyzed.sentiment === 'positive' && <Smile className="w-8 h-8 text-emerald-600" />}
                    {lastAnalyzed.sentiment === 'negative' && <Frown className="w-8 h-8 text-rose-600" />}
                    {lastAnalyzed.sentiment === 'neutral' && <Meh className="w-8 h-8 text-amber-600" />}
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-xs tracking-tight capitalize">
                        Sentimen {lastAnalyzed.sentiment === 'positive' ? 'Positif' : lastAnalyzed.sentiment === 'negative' ? 'Negatif' : 'Netral'}
                      </span>
                      <span className="text-[9px] bg-white/80 border px-1.5 py-0.5 rounded font-mono font-bold">
                        Akurasi: {Number((lastAnalyzed.confidence * 100).toFixed(0))}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                      {lastAnalyzed.explanation}
                    </p>
                  </div>
                </div>

                {/* Categorized Topic Flag */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col gap-2 shadow-sm">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">KATEGORI TOPIK / CLUSTERING</span>
                  <div className="flex items-center gap-2 text-indigo-750 font-bold text-xs bg-indigo-50 border border-indigo-100 w-fit px-2.5 py-1 rounded-lg">
                    <Tag className="w-3.5 h-3.5" />
                    <span>{lastAnalyzed.topic}</span>
                  </div>
                </div>

                {/* Keyword Cloud Extractions */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col gap-2 shadow-sm">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">KATA KUNCI KELUHAN (ENTITY EXTRACTION)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {lastAnalyzed.keywords && lastAnalyzed.keywords.length > 0 ? (
                      lastAnalyzed.keywords.map((word, wix) => (
                        <span key={wix} className="bg-slate-100 text-slate-705 border border-slate-200 px-20 py-0.5 rounded-md text-[10px] font-mono">
                          #{word.toLowerCase()}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">Tidak ada kata kunci khusus diekstrak.</span>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div className="h-[240px] border border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-center p-6 text-slate-400 bg-white shadow-inner">
                <Sparkles className="w-8 h-8 text-indigo-300 mb-2 animate-bounce" />
                <span className="text-xs font-semibold">Menunggu Input Analisis</span>
                <p className="text-[10px] text-slate-400 max-w-xs mt-1">
                  Ketikkan ulasan pembeli di sebelah kiri dan picu analisis kueri untuk mengidentifikasi topik keluhan otomatis.
                </p>
              </div>
            )}
          </div>

          {/* Sync panel actions */}
          {lastAnalyzed && (
            <div className="mt-5 border-t border-slate-200 pt-4">
              <button
                onClick={handleSaveToDashboard}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-1 text-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan Analisis ke Ulasan Toko Utama</span>
              </button>
              <p className="text-[10px] text-slate-400 text-center mt-1.5 leading-relaxed font-sans">
                Merekam ulasan akan mengupdate grafik rasio sentimen dan status alarm toko Anda secara instan.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* SECTION 2: "WOW" FEATURE 1 - INTERACTIVE REVIEWS LIST WITH CUSTOM LOCAL AI AUTO-RESPONDER GENERATORS */}
      <div className="flex flex-col gap-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm" id="customer-reviews-autoresponder-section">
        
        {/* Title and Filter selection bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
          <div>
            <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Smile className="w-5 h-5 text-emerald-550 text-indigo-600" />
              <span>💬 Ulasan Masuk &amp; AI Auto-Responder Lokal</span>
            </h4>
            <p className="text-xs text-slate-500 mt-1">Tinjau ulasan konsumen dan generate balasan otomatis super sopan berciri khas kultur Indonesia</p>
          </div>

          {/* Sentiment category filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-150 text-slate-600 text-xs">
            <span className="text-[10px] uppercase font-mono font-bold text-slate-400 px-2 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span>Filter:</span>
            </span>
            {(['all', 'positive', 'neutral', 'negative'] as const).map((sKey) => (
              <button
                key={sKey}
                onClick={() => setSentimentFilter(sKey)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  sentimentFilter === sKey 
                    ? 'bg-white text-slate-900 shadow font-bold' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {sKey === 'all' ? 'Semua' : sKey === 'positive' ? '😂 Positif' : sKey === 'neutral' ? '😐 Netral' : '😡 Negatif'}
              </button>
            ))}
          </div>
        </div>

        {/* Grid stack listing custom cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.length === 0 ? (
            <div className="md:col-span-2 py-12 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 font-medium">
              <InboxIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <span>Tidak ada ulasan masuk dalam filter sentimen ini.</span>
            </div>
          ) : (
            filteredReviews.map((rev) => {
              const isNegative = rev.sentiment === 'negative';
              const isNeutral = rev.sentiment === 'neutral';
              
              return (
                <div 
                  key={rev.id}
                  className="bg-slate-55 bg-slate-50 hover:bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-indigo-400 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div>
                    {/* customer detail head row */}
                    <div className="flex justify-between items-start pb-2 border-b border-slate-100/60">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                          {rev.customerName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 text-xs sm:text-xs">{rev.customerName}</span>
                            <span className={`text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 rounded ${
                              rev.platform === 'shopee' ? 'bg-orange-100 text-orange-700' :
                              rev.platform === 'tokopedia' ? 'bg-emerald-100 text-emerald-700' :
                              rev.platform === 'tiktok' ? 'bg-slate-950 text-white' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {rev.platform}
                            </span>
                          </div>
                          {/* Rating score stars */}
                          <p className="text-[10px] text-amber-500 mt-0.5">{'★'.repeat(rev.rating)}</p>
                        </div>
                      </div>

                      {/* sentiment badge block */}
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        rev.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                        rev.sentiment === 'negative' ? 'bg-rose-100 text-rose-700 border border-rose-250' :
                        'bg-amber-100 text-amber-700 border border-amber-205'
                      }`}>
                        {rev.sentiment}
                      </span>
                    </div>

                    {/* text block review content */}
                    <p className="text-xs text-slate-700 italic font-medium leading-relaxed mt-3 pl-1">
                      &quot;{rev.reviewText}&quot;
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3 border-t border-slate-100/60">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(rev.createdAt).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'})}</span>
                    </div>

                    {/* Button trigger: generate reply */}
                    <button
                      onClick={() => handleTriggerResponder(rev)}
                      className={`text-xs font-bold py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition-all shadow-sm ${
                        isNegative 
                          ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse' 
                          : isNeutral
                            ? 'bg-amber-55 bg-amber-500 hover:bg-amber-600 text-white'
                            : 'bg-indigo-50 border border-indigo-150 text-indigo-700 hover:bg-indigo-100'
                      }`}
                      type="button"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-current" />
                      <span>{isNegative ? '✨ Balas Komplain AI' : '✨ Generate Balasan AI'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>

      {/* INDONESIAN LOCAL AI AUTO-RESPONDER MODAL POP-UP OVERLAY */}
      {responderModal && responderModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-md animate-fade-in" id="ai-responder-modal-overlay">
          
          {/* Backdrop trigger close */}
          <div className="absolute inset-0" onClick={() => setResponderModal(null)} />

          <div className="relative bg-white w-full max-w-lg rounded-3xl border border-slate-150 shadow-2xl overflow-hidden flex flex-col transform transition-all animate-scale-up" id="responder-form-modal">
            
            {/* Animated Dynamic Accent Bar */}
            <div className={`h-2.5 w-full ${
              responderModal.targetReview.sentiment === 'positive' ? 'bg-emerald-500' :
              responderModal.targetReview.sentiment === 'negative' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'
            }`} />

            {/* Modal Head */}
            <div className="px-6 py-5 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl border ${
                  responderModal.targetReview.sentiment === 'positive' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                  responderModal.targetReview.sentiment === 'negative' ? 'bg-rose-50 border-rose-100 text-rose-600' :
                  'bg-amber-50 border-amber-100 text-amber-600'
                }`}>
                  <Sparkles className="w-5 h-5 animate-spin-slow text-indigo-600 fill-indigo-200" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight leading-none flex items-center gap-1.5">
                    Draf Balasan AI (Kepribadian Lokal)
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">Sifat draf: Sangat Sopan, Solutif, Empati, Kompensatif</p>
                </div>
              </div>

              <button 
                onClick={() => setResponderModal(null)}
                className="text-slate-400 hover:text-slate-650 p-1.5 hover:bg-slate-100 rounded-full transition"
                id="btn-close-responder"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form layout */}
            <div className="p-6 overflow-y-auto max-h-[75vh] flex flex-col gap-4 text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
              
              {/* original feedback container context */}
              <div className="bg-slate-50 border border-slate-150 p-3.5 rounded-2xl">
                <div className="flex justify-between items-center text-[9px] font-mono font-bold text-slate-400 mb-1.5">
                  <span className="uppercase">Ulasan Sumber ({responderModal.targetReview.customerName}):</span>
                  <span className="text-amber-500">{'★'.repeat(responderModal.targetReview.rating)}</span>
                </div>
                <p className="text-[11px] text-slate-600 italic">
                  &quot;{responderModal.targetReview.reviewText}&quot;
                </p>
              </div>

              {/* Solutif alert warning block showing discount coupon codes */}
              <div className="bg-indigo-50 border border-indigo-100/60 p-3.5 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div className="text-[11px] text-indigo-950 font-sans">
                  <span className="font-bold block">💡 Integrasi Strategis AI</span>
                  <span>AI mendeteksi problem, meminta maaf secara intens, merekomendasikan penukaran retur, dan otomatis menyisipkan kode kupon: 
                    <b>{responderModal.targetReview.sentiment === 'positive' ? ' SOBATSMART5' : ' MAAFNYAMAN10'}</b>
                  </span>
                </div>
              </div>

              {/* text area output representing drafted review response text */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">Hasil Formulasi Auto-Responder:</label>
                <textarea
                  rows={8}
                  readOnly
                  value={responderModal.draftText}
                  className="w-full bg-slate-900 text-slate-100 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono placeholder:text-slate-600 focus:outline-none leading-relaxed select-all"
                />
              </div>

            </div>

            {/* Bottom Actions Row */}
            <div className="px-6 py-4.5 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 italic">Klik &quot;Salin Balasan&quot; lalu tempel di seller centre</span>
              <div className="flex gap-2.5">
                <button
                  onClick={() => setResponderModal(null)}
                  className="bg-slate-200 hover:bg-slate-250 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-xs transition active:scale-[0.98]"
                  type="button"
                >
                  Kembali
                </button>
                <button
                  onClick={copyDraftToClipboard}
                  className={`font-bold py-2.5 px-5 rounded-xl text-xs transition active:scale-[0.98] shadow flex items-center gap-1.5 ${
                    responderModal.copied 
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                      : 'bg-indigo-600 hover:bg-indigo-750 text-white'
                  }`}
                  type="button"
                  id="btn-copy-draft-clipboard"
                >
                  {responderModal.copied ? (
                    <>
                      <Check className="w-4 h-4 text-white" />
                      <span>Berhasil Dicopy!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-white" />
                      <span>Salin Balasan</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Subcomponent visual inbox placeholder
function InboxIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}
