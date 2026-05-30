/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  HelpCircle, 
  Layers, 
  Database, 
  ShieldAlert, 
  TrendingUp, 
  FileText, 
  ShoppingBag, 
  CheckCircle2, 
  Check, 
  Cpu, 
  ArrowRight,
  UserCheck
} from 'lucide-react';

interface FeatureItem {
  id: string;
  tabKey: string;
  title: string;
  tag: string;
  shortDesc: string;
  icon: React.ReactNode;
  techStack: string[];
  benefits: string[];
  difficulty: 'Sangat Mudah' | 'Medium' | 'Sistem Inti';
}

interface FeaturesCatalogProps {
  onNavigateToTab: (tabKey: string) => void;
}

export default function FeaturesCatalog({ onNavigateToTab }: FeaturesCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const catalogue: FeatureItem[] = [
    {
      id: 'inv-sync',
      tabKey: 'dashboard',
      title: 'Centralized Omnichannel Inventory',
      tag: 'Inventory',
      shortDesc: 'Manajemen ketersediaan stok produk terpusat yang terintegrasi real-time di Shopee, Tokopedia, TikTok Shop, dan WhatsApp.',
      icon: <ShoppingBag className="w-6 h-6 text-emerald-500" />,
      techStack: ['React', 'PostgreSQL', 'Debounce Async Sync', 'BOM Recipe Matching'],
      benefits: [
        'Mencegah overselling antar kanal e-commerce',
        'Satu kali update stok menyinkronkan seluruh toko digital',
        'Notifikasi warning otomatis jika stok kritis'
      ],
      difficulty: 'Sistem Inti'
    },
    {
      id: 'bom-recipe',
      tabKey: 'dashboard',
      title: 'Automated Recipe Deduct (Bill of Materials)',
      tag: 'BOM',
      shortDesc: 'Melacak pengurangan material mentah/bahan baku secara otomatis saat produk olahan (contoh: Kue Kering Cokelat) laku terjual.',
      icon: <Layers className="w-6 h-6 text-teal-500" />,
      techStack: ['Ingredient Schema', 'BOM Mapping', 'Cascade Stock Triggers'],
      benefits: [
        'Prediksi kebutuhan stok beli bahan baku',
        'Visualisasi ROP (Reorder Point) cerdas',
        'Mengurangi kerugian bahan kedaluwarsa'
      ],
      difficulty: 'Sistem Inti'
    },
    {
      id: 'lock-sim',
      tabKey: 'locking',
      title: 'Concurrency Locking Simulator',
      tag: 'Database',
      shortDesc: 'Simulasi interaktif terjadinya perlombaan thread data (Race Condition) dan demonstrasi solusi pencegahan (Atomic Update & Pessimistic Locking).',
      icon: <ShieldAlert className="w-6 h-6 text-rose-500" />,
      techStack: ['FOR UPDATE Locks', 'Atomic Update (stock >= qty)', 'Stale Read Protection'],
      benefits: [
        'Memahami bahaya inkonsistensi data transaksi barengan',
        'Belajar kueri SQL transaksi bankable yang aman',
        'Pencegahan stok bernilai minus di database'
      ],
      difficulty: 'Sistem Inti'
    },
    {
      id: 'gemini-ai',
      tabKey: 'reviews',
      title: 'Indonesian AI Customer Review NLP',
      tag: 'AI NLP',
      shortDesc: 'Gunakan Google Gemini AI untuk menganalisis sentimen bahasa Indonesia, mendeteksi emosi, mengekstrak kata kunci, dan mengklasifikasikan topik ulasan.',
      icon: <Sparkles className="w-6 h-6 text-indigo-500" />,
      techStack: ['@google/genai SDK', 'Topic Clustering NLP', 'Gemini 2.5 Flash'],
      benefits: [
        'Menemukan masalah kemasan/pengiriman logistik secara instan',
        'Kategorisasi otomatis ulasan masuk tanpa disortir manual',
        'Skor akurasi kepercayaan tinggi untuk asisten operasional'
      ],
      difficulty: 'Sistem Inti'
    },
    {
      id: 'db-erd',
      tabKey: 'db',
      title: 'UML Interactive ERD Class Map',
      tag: 'Database',
      shortDesc: 'Struktur kamus data PostgreSQL teroptimasi lengkap dengan relasi Foreign Key, index pencarian SKU, dan schema ddl exporter SQL.',
      icon: <Database className="w-6 h-6 text-cyan-500" />,
      techStack: ['PostgreSQL Schema', 'Primary Key Mapping', 'Indexes tuning'],
      benefits: [
        'Kamus data terdokumentasi rapi',
        'Dukungan ekspor skema SQL siap saji yang clean',
        'Pembelajaran integrasi relasional tepercaya'
      ],
      difficulty: 'Medium'
    },
    {
      id: 'user-profile',
      tabKey: 'account',
      title: 'Interactive User Profile & Shop Settings',
      tag: 'Akun',
      shortDesc: 'Kustomisasi identitas pemilik warung, alamat pengiriman invoice, kategori usaha, dan pemilihan kanal sinkronisasi omnichannel aktif.',
      icon: <UserCheck className="w-6 h-6 text-amber-500" />,
      techStack: ['React Local State', 'Local Storage Sync', 'Multi-channel Switched'],
      benefits: [
        'Data owner dinamis yang menyatu di dashboard',
        'Manajemen toggle on/off platform marketplace sesukanya',
        'Enkripsi lokal sesi user terproteksi'
      ],
      difficulty: 'Sangat Mudah'
    }
  ];

  const filtered = catalogue.filter(f => {
    const matchesSearch = f.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          f.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          f.techStack.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesTag = selectedTag === 'all' || f.tag === selectedTag;
    return matchesSearch && matchesTag;
  });

  const tags = ['all', 'Inventory', 'BOM', 'Database', 'AI NLP', 'Akun'];

  return (
    <div id="features-catalog-panel" className="flex flex-col gap-6">
      
      {/* Search and Filters Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-250 border-slate-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-sm">
        <div className="flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari fitur aplikasi atau tech stack (misal: 'Gemini', 'Lock')..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
          />
        </div>

        {/* Filter tags */}
        <div className="flex flex-wrap gap-1.5 self-start md:self-auto">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                selectedTag === tag 
                  ? 'bg-emerald-600 text-white shadow-sm' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tag === 'all' ? 'Semua Kategori' : tag}
            </button>
          ))}
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((feat) => {
          // Dynamic category colorful highlights
          const getCardStyle = (tag: string) => {
            switch (tag) {
              case 'Inventory':
                return {
                  borderHover: 'hover:border-emerald-400 hover:shadow-emerald-500/10 hover:shadow-xl hover:translate-y-[-2px]',
                  tagBg: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
                  bgIcon: 'bg-emerald-50 border border-emerald-100/50',
                  btnStyle: 'bg-slate-50 hover:bg-emerald-500 hover:text-white hover:border-emerald-500'
                };
              case 'BOM':
                return {
                  borderHover: 'hover:border-teal-400 hover:shadow-teal-500/10 hover:shadow-xl hover:translate-y-[-2px]',
                  tagBg: 'bg-teal-50 text-teal-700 border border-teal-100',
                  bgIcon: 'bg-teal-50 border border-teal-100/50',
                  btnStyle: 'bg-slate-50 hover:bg-teal-500 hover:text-white hover:border-teal-500'
                };
              case 'Database':
                return {
                  borderHover: 'hover:border-amber-400 hover:shadow-amber-500/10 hover:shadow-xl hover:translate-y-[-2px]',
                  tagBg: 'bg-amber-50 text-amber-700 border border-amber-100',
                  bgIcon: 'bg-amber-50 border border-amber-100/50',
                  btnStyle: 'bg-slate-50 hover:bg-amber-500 hover:text-white hover:border-amber-500'
                };
              case 'AI NLP':
                return {
                  borderHover: 'hover:border-indigo-400 hover:shadow-indigo-500/10 hover:shadow-xl hover:translate-y-[-2px]',
                  tagBg: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
                  bgIcon: 'bg-indigo-50 border border-indigo-100/50',
                  btnStyle: 'bg-slate-50 hover:bg-indigo-500 hover:text-white hover:border-indigo-500'
                };
              case 'Akun':
                return {
                  borderHover: 'hover:border-cyan-400 hover:shadow-cyan-500/10 hover:shadow-xl hover:translate-y-[-2px]',
                  tagBg: 'bg-cyan-50 text-cyan-700 border border-cyan-100',
                  bgIcon: 'bg-cyan-50 border border-cyan-100/50',
                  btnStyle: 'bg-slate-50 hover:bg-cyan-500 hover:text-white hover:border-cyan-500'
                };
              default:
                return {
                  borderHover: 'hover:border-slate-350 hover:shadow-md hover:translate-y-[-2px]',
                  tagBg: 'bg-slate-50 text-slate-700 border border-slate-150',
                  bgIcon: 'bg-slate-50 border border-slate-150',
                  btnStyle: 'bg-slate-50 hover:bg-slate-800 hover:text-white hover:border-slate-800'
                };
            }
          };

          const styles = getCardStyle(feat.tag);

          return (
            <div 
              key={feat.id}
              className={`bg-white rounded-3xl border border-slate-200/80 shadow-sm transition-all duration-300 p-6 flex flex-col justify-between ${styles.borderHover}`}
            >
              <div>
                {/* Badge difficulty */}
                <div className="flex justify-between items-center mb-4">
                  <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded font-mono ${
                    feat.difficulty === 'Sangat Mudah' ? 'bg-green-100 text-green-800 border border-green-200' :
                    feat.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                    'bg-red-50 text-red-800 border border-red-150'
                  }`}>
                    {feat.difficulty}
                  </span>

                  <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-lg uppercase ${styles.tagBg}`}>
                    {feat.tag}
                  </span>
                </div>

                {/* Title Content */}
                <div className="flex items-start gap-3.5 mb-2.5">
                  <div className={`p-2.5 rounded-2xl shrink-0 ${styles.bgIcon}`}>
                    {feat.icon}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 tracking-tight leading-snug mt-1">
                    {feat.title}
                  </h4>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {feat.shortDesc}
                </p>

                {/* Benefits list */}
                <div className="border-t border-slate-100 pt-3.5 mb-4">
                  <span className="text-[10px] font-bold text-slate-400 block mb-1.5 uppercase">MANFAAT PEMILIK TOKO:</span>
                  <ul className="flex flex-col gap-1 text-[11px] text-slate-500">
                    {feat.benefits.map((benefit, bindex) => (
                      <li key={bindex} className="flex items-start gap-1.5 font-sans leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              <div>
                {/* Tech stack badge strip */}
                <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3.5 mt-4">
                  {feat.techStack.map((stack) => (
                    <span key={stack} className="px-2 py-0.5 bg-indigo-50/50 text-indigo-700/80 border border-indigo-100/50 rounded text-[9.5px] font-mono font-medium">
                      {stack}
                    </span>
                  ))}
                </div>

                {/* CTA Navigation Action */}
                <button
                  onClick={() => onNavigateToTab(feat.tabKey)}
                  className={`w-full mt-5 border py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer active:scale-[0.98] ${styles.btnStyle}`}
                >
                  <span>Buka &amp; Coba Fitur Ini</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <HelpCircle className="w-8 h-8 text-slate-300" />
            <span className="text-xs font-semibold">Tidak ditemukan fitur atau tech stack "{searchQuery}"</span>
            <button
              onClick={() => { setSearchQuery(''); setSelectedTag('all'); }}
              className="text-xs text-emerald-600 underline font-bold"
            >
              Reset Filter Pencarian
            </button>
          </div>
        )}

      </div>
      
    </div>
  );
}
