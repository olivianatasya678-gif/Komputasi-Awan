/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DATABASE_SCHEMA_ENTITIES, RAW_SQL_POSTGRES } from '../data/databaseSchema';
import { DBTable, DBColumn } from '../types';
import { 
  Database, 
  Key, 
  Link2, 
  Code, 
  Info, 
  Copy, 
  Check, 
  Eye, 
  Server, 
  Network, 
  Zap,
  ArrowRight
} from 'lucide-react';

export default function DBVisualizer() {
  const [activeTab, setActiveTab] = useState<'erd' | 'sql' | 'optimization'>('erd');
  const [selectedTable, setSelectedTable] = useState<string | null>('product_variants');
  const [copied, setCopied] = useState(false);

  const copySQL = () => {
    navigator.clipboard.writeText(RAW_SQL_POSTGRES);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentTableData = DATABASE_SCHEMA_ENTITIES.find(t => t.name === selectedTable);

  // Identify tables related to selectedTable (either parent or child)
  const getRelatedTables = (tableName: string): string[] => {
    const related = new Set<string>();
    DATABASE_SCHEMA_ENTITIES.forEach(table => {
      // If other table points to this table
      table.columns.forEach(col => {
        if (col.isFk && col.fkTable === tableName) {
          related.add(table.name);
        }
      });
      // If this table points to other table
      if (table.name === tableName) {
        table.columns.forEach(col => {
          if (col.isFk && col.fkTable) {
            related.add(col.fkTable);
          }
        });
      }
    });
    return Array.from(related);
  };

  const relatedTables = selectedTable ? getRelatedTables(selectedTable) : [];

  return (
    <div id="db-visualizer" className="bg-slate-50 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Tab Header */}
      <div className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-850">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold tracking-tight">Desain Arsitektur Database & ERD</h3>
            <p className="text-xs text-slate-400">Skema relasional PostgreSQL teroptimasi untuk operasional omnichannel UMKM</p>
          </div>
        </div>

        <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700 w-full sm:w-auto self-stretch sm:self-auto">
          <button
            onClick={() => setActiveTab('erd')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'erd' 
                ? 'bg-emerald-500 text-white shadow-sm' 
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            Interactive ERD
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'sql' 
                ? 'bg-emerald-500 text-white shadow-sm' 
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            PostgreSQL Script
          </button>
          <button
            onClick={() => setActiveTab('optimization')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              activeTab === 'optimization' 
                ? 'bg-emerald-500 text-white shadow-sm' 
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Indeks & Optimasi
          </button>
        </div>
      </div>

      {activeTab === 'erd' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
          {/* Quick Info Alerts */}
          <div className="lg:col-span-12 bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 flex gap-3 text-sm text-emerald-800">
            <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Petunjuk Interaktif:</span> Klik kartu tabel database mana pun di panel kiri untuk melihat informasi kamus data secara detail (tipe data, indeks, keterkaitan relasi, dan <i>constraints</i>) di panel kanan. Tabel berelasi akan otomatis menyala hijau terang.
            </div>
          </div>

          {/* Left Panel: Graphical ERD Node list */}
          <div className="lg:col-span-7 bg-slate-100/60 rounded-xl border border-slate-200/80 p-5 flex flex-col gap-5 min-h-[500px]">
            <span className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Diagram Relasi Entitas (Model Relasional)</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
               {DATABASE_SCHEMA_ENTITIES.map((table) => {
                const isSelected = selectedTable === table.name;
                const isRelated = relatedTables.includes(table.name);

                return (
                  <div
                    key={table.name}
                    id={`erd-node-${table.name}`}
                    onClick={() => setSelectedTable(table.name)}
                    className={`cursor-pointer rounded-xl border transition-all duration-300 ${
                      isSelected 
                        ? 'border-emerald-500 bg-white ring-2 ring-emerald-500/20 shadow-md' 
                        : isRelated
                          ? 'border-teal-400 bg-white shadow-sm ring-2 ring-teal-400/10'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    {/* Node Header */}
                    <div className={`px-4 py-2.5 rounded-t-xl font-mono text-xs font-bold flex items-center justify-between border-b ${
                      isSelected 
                        ? 'bg-emerald-500 text-white border-emerald-600' 
                        : isRelated
                          ? 'bg-teal-50 text-teal-900 border-teal-100'
                          : 'bg-slate-550/10 bg-slate-50 text-slate-700 border-slate-100'
                    }`}>
                      <div className="flex items-center gap-1.5">
                        <Server className="w-3.5 h-3.5 shrink-0" />
                        <span>{table.name}</span>
                      </div>
                      {isSelected && (
                        <span className="px-1.5 py-0.5 text-[9px] bg-emerald-700 text-white rounded font-sans uppercase">Aktif</span>
                      )}
                      {!isSelected && isRelated && (
                        <span className="px-1.5 py-0.5 text-[9px] bg-teal-600 text-white rounded font-sans uppercase">Relasi</span>
                      )}
                    </div>

                    {/* Node Preview Columns */}
                    <div className="p-3 flex flex-col gap-1.5 text-[11px] font-mono text-slate-600">
                      {table.columns.slice(0, 4).map((col) => (
                        <div key={col.name} className="flex justify-between items-center">
                          <div className="flex items-center gap-1 truncate w-[70%]">
                            {col.isPk ? (
                              <Key className="w-3 h-3 text-amber-500 shrink-0" />
                            ) : col.isFk ? (
                              <Link2 className="w-3 h-3 text-cyan-500 shrink-0" />
                            ) : (
                              <div className="w-3 h-3 rounded-full bg-slate-350 shrink-0 border border-slate-300" />
                            )}
                            <span className={col.isPk ? 'font-semibold text-slate-800' : ''}>{col.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0">{col.type}</span>
                        </div>
                      ))}
                      {table.columns.length > 4 && (
                        <span className="text-[9px] text-slate-400 italic mt-1 font-sans">
                          + {table.columns.length - 4} kolom lainnya...
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Logical Data Flow Map illustration */}
            <div className="mt-2 bg-slate-900 text-slate-350 rounded-xl p-4 font-mono text-xs border border-slate-800 flex flex-col gap-2">
              <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                <Network className="w-3.5 h-3.5" /> Omnichannel Stock & Ingredient Logic Map:
              </span>
              <div className="flex flex-wrap items-center gap-2 text-[11px] mt-1 text-slate-300">
                <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">Orders</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                <span className="bg-slate-800 px-2 py-1 rounded border border-slate-700">Order Items</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                <span className="bg-emerald-950/50 text-emerald-300 px-2 py-1 rounded border border-emerald-900 border-dashed">Product Variants (Atur Stock)</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-500" />
                <span className="bg-sky-950/50 text-sky-400 px-2 py-1 rounded border border-sky-900">BOM (Resep)</span>
                <ArrowRight className="w-3.5 h-3.5 text-sky-500" />
                <span className="bg-indigo-950/50 text-indigo-300 px-2 py-1 rounded border border-indigo-900">Materials (Bahan Baku)</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Data Dictionary of Clicked Table */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {currentTableData ? (
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex flex-col gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-emerald-600 font-bold text-base">[{currentTableData.name}]</span>
                    <span className="text-xs text-slate-400 font-medium">Table Dictionary</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed font-sans">{currentTableData.description}</p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <span className="text-xs font-semibold text-slate-700 block mb-2.5">Daftar Field & Tipe Data:</span>
                  <div className="flex flex-col gap-2.5">
                    {currentTableData.columns.map((col) => (
                      <div key={col.name} className="border-b border-dashed border-slate-100 pb-2 flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 font-mono text-xs">
                            {col.isPk ? (
                              <Key className="w-3.5 h-3.5 text-amber-500 shrink-0" title="Primary Key" />
                            ) : col.isFk ? (
                              <Link2 className="w-3.5 h-3.5 text-cyan-500 shrink-0" title="Foreign Key" />
                            ) : (
                              <span className="w-3.5 h-3.5 rounded-full bg-slate-100 border border-slate-350 shrink-0 block" />
                            )}
                            <span className="font-bold text-slate-800">{col.name}</span>
                          </div>
                          
                          <div className="flex gap-1">
                            <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-mono">
                              {col.type}
                            </span>
                            {col.nullable ? (
                              <span className="bg-slate-50 text-slate-400 px-1.5 py-0.5 rounded text-[9px] font-sans">NULL</span>
                            ) : (
                              <span className="bg-red-50 text-red-500 px-1.5 py-0.5 rounded text-[9px] font-sans font-medium">NOT_NULL</span>
                            )}
                          </div>
                        </div>

                        {/* Foreign Key and Constraints Details */}
                        {col.isFk && col.fkTable && (
                          <div className="text-[10px] text-cyan-700 bg-cyan-50/70 py-0.5 px-2 rounded-md font-mono flex items-center gap-1 w-fit">
                            <Link2 className="w-3 h-3" /> Relates to: <span className="underline font-bold">{col.fkTable}({col.fkColumn})</span>
                          </div>
                        )}

                        {col.checkConstraint && (
                          <div className="text-[10px] text-rose-700 bg-rose-50/70 py-0.5 px-2 rounded-md font-mono flex items-center gap-1 w-fit">
                            <span className="font-bold">Constraint:</span> <span>{col.checkConstraint}</span>
                          </div>
                        )}

                        <p className="text-xs text-slate-500 font-sans leading-relaxed pl-5">
                          {col.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 flex flex-col items-center gap-2">
                <Eye className="w-8 h-8 text-slate-300" />
                <span className="text-sm">Klik salah satu tabel di diagram untuk menginspeksi rincian kamus data</span>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'sql' && (
        <div className="p-6">
          <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-850 flex flex-col">
            <div className="bg-slate-800 px-4 py-2 flex justify-between items-center border-b border-slate-750">
              <span className="font-mono text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5" /> schema_warungsmart_opt.sql (PostgreSQL compliant)
              </span>
              <button
                onClick={copySQL}
                className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white hover:bg-slate-700 rounded transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin Kode'}</span>
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-xs font-mono text-slate-350 bg-slate-950 leading-relaxed max-h-[500px]">
              {RAW_SQL_POSTGRES}
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'optimization' && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2 mb-3">
              <Zap className="text-amber-500 w-4.5 h-4.5" /> Optimasi Indeks Database
            </h4>
            <div className="flex flex-col gap-4 text-xs text-slate-650 leading-relaxed">
              <div>
                <strong className="block text-slate-800 text-[13px] font-semibold mb-1">
                  1. Indeks Pencarian SKU Cepat (<code>idx_variants_sku</code> &amp; <code>idx_products_sku</code>)
                </strong>
                Mencegah <i>sequential scan</i> table saat melakukan synchronisasi stok multi-platform e-commerce. Sistem dapat langsung memetakan payload SKU platform ke baris yang sesuai dalam orde milidetik (sub-milisecond index seek).
              </div>
              <hr className="border-slate-100" />
              <div>
                <strong className="block text-slate-800 text-[13px] font-semibold mb-1">
                  2. Optimasi Master-Detail <code>idx_order_items_variant</code>
                </strong>
                Komponen kueri analitik dashboard sering mengagregasikan variasi produk terlaris. Menggunakan indeks pada foreign-key <code>variant_id</code> meningkatkan kecepatan join data secara signifikan.
              </div>
              <hr className="border-slate-100" />
              <div>
                <strong className="block text-slate-800 text-[13px] font-semibold mb-1">
                  3. Indeks Sektoral Berpartisi <code>idx_reviews_unprocessed</code>
                </strong>
                Dengan menambahkan filter kueri terarah (Partial Index):
                <pre className="bg-slate-50 p-2 rounded mt-1 text-[11px] font-mono border border-slate-100">
                  {"CREATE INDEX ... WHERE sentiment = 'unanalyzed'"}
                </pre>
                Database hanya mengindeks data yang menunggu untuk diproses NLP oleh Gemini, menjaga ukuran indeks tetap kecil dan proses pipeline analitik berkecepatan tinggi.
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2 mb-3">
              <Server className="text-blue-500 w-4.5 h-4.5" /> Integritas Relasional &amp; Constraints
            </h4>
            <div className="flex flex-col gap-4 text-xs text-slate-650 leading-relaxed">
              <div>
                <strong className="block text-slate-800 text-[13px] font-semibold mb-1">
                  Akurasi Stok (Constraint <code>chk_variant_stock CHECK (stock &gt;= 0)</code>)
                </strong>
                Kekuatan integrasional relasional menjaga level stok tidak mungkin bernilai minus pada layer database. Jika sisa stok hanya 1, dan ada transaksi balapan untuk membeli 2 unit, database akan melontarkan error Constraint Violation, menolak salah satu transaksi, dan memicu rollback aman.
              </div>
              <hr className="border-slate-100" />
              <div>
                <strong className="block text-slate-800 text-[13px] font-semibold mb-1">
                  Cascading &amp; Restrict Rule
                </strong>
                <ul className="list-disc pl-4 space-y-1.5 mt-1">
                  <li><code>ON DELETE CASCADE</code> pada tautan <code>product_id</code>: Menjadamin jika produk master dihapus, seluruh variabilitas pecahannya akan otomatis bersih tanpa menyisakan data sampah.</li>
                  <li><code>ON DELETE RESTRICT</code> pada <code>material_id</code> di BOM: Mencegah pengguna tidak sengaja menghapus bahan baku yang masih dikaitkan dengan formula resep produk aktif.</li>
                </ul>
              </div>
              <hr className="border-slate-100" />
              <div>
                <strong className="block text-slate-800 text-[13px] font-semibold mb-1">
                  Keunikan Kunci Majemuk (Composite Unique Constraint)
                </strong>
                Kombinasi <code>UNIQUE(platform, external_order_id)</code> menjamin ID order dari Shopee atau Tokopedia tidak akan terduplikasi di sistem database pusat, menghindari redundansi pelacakan omset.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
