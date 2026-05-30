/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  X, 
  Search, 
  ChevronRight, 
  Check, 
  Layers, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle 
} from 'lucide-react';
import { StoreProduct, StoreProductVariant } from '../types';

interface InventoryManagerProps {
  products: StoreProduct[];
  onAddProduct: (newProduct: StoreProduct) => void;
  showToast: (message: string) => void;
}

export default function InventoryManager({ products, onAddProduct, showToast }: InventoryManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states for new product
  const [newSku, setNewSku] = useState('');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState<number>(0);
  
  // Dynamic variants inputs
  const [variantInputs, setVariantInputs] = useState<Array<{
    sku: string;
    name: string;
    shopeeStock: number;
    tokopediaStock: number;
    tiktokStock: number;
    reorderPoint: number;
  }>>([
    { sku: '', name: 'Original', shopeeStock: 5, tokopediaStock: 4, tiktokStock: 3, reorderPoint: 5 }
  ]);

  // Handle SKU input helper (auto-prefixes variants with product SKU)
  const handleProductSkuChange = (val: string) => {
    const uppercaseVal = val.toUpperCase().replace(/\s+/g, '-');
    setNewSku(uppercaseVal);
    // Update first variant SKU prefix if empty or matches old format
    setVariantInputs(prev => prev.map((v, idx) => {
      if (idx === 0 && (!v.sku || v.sku.startsWith(newSku))) {
        return { ...v, sku: uppercaseVal + '-ORI' };
      }
      return v;
    }));
  };

  const handleAddVariantInput = () => {
    setVariantInputs(prev => [
      ...prev,
      { sku: newSku ? `${newSku}-${prev.length + 1}` : '', name: '', shopeeStock: 5, tokopediaStock: 5, tiktokStock: 5, reorderPoint: 5 }
    ]);
  };

  const handleRemoveVariantInput = (index: number) => {
    if (variantInputs.length <= 1) {
      showToast('⚠️ Minimal harus ada 1 varian produk!');
      return;
    }
    setVariantInputs(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleVariantChange = (index: number, field: string, value: any) => {
    setVariantInputs(prev => prev.map((v, idx) => {
      if (idx === index) {
        if (field === 'sku') {
          return { ...v, [field]: value.toUpperCase().replace(/\s+/g, '-') };
        }
        return { ...v, [field]: value };
      }
      return v;
    }));
  };

  const resetForm = () => {
    setNewSku('');
    setNewName('');
    setNewPrice(0);
    setVariantInputs([{ sku: '', name: 'Original', shopeeStock: 5, tokopediaStock: 4, tiktokStock: 3, reorderPoint: 5 }]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newSku || !newName || newPrice <= 0) {
      showToast('⚠️ Tolong lengkapi seluruh data produk utama dengan benar!');
      return;
    }

    // Verify variants
    const validVariants = variantInputs.filter(v => v.sku && v.name);
    if (validVariants.length === 0) {
      showToast('⚠️ Tolong lengkapi minimal 1 varian (isi SKU dan Nama Varian)!');
      return;
    }

    const newProductId = 'prod-' + Math.random().toString(36).substring(2, 9);
    const formattedVariants: StoreProductVariant[] = validVariants.map((v, idx) => {
      const shopeeVal = Number(v.shopeeStock) || 0;
      const tokopediaVal = Number(v.tokopediaStock) || 0;
      const tiktokVal = Number(v.tiktokStock) || 0;
      const totalVal = shopeeVal + tokopediaVal + tiktokVal;
      return {
        id: `var-${newProductId}-${idx}`,
        productId: newProductId,
        sku: v.sku,
        name: v.name,
        shopeeStock: shopeeVal,
        tokopediaStock: tokopediaVal,
        tiktokStock: tiktokVal,
        stock: totalVal,
        reorderPoint: Number(v.reorderPoint)
      };
    });

    const completeProduct: StoreProduct = {
      id: newProductId,
      sku: newSku,
      name: newName,
      price: Number(newPrice),
      variants: formattedVariants
    };

    onAddProduct(completeProduct);
    setIsModalOpen(false);
    resetForm();
    showToast(`✨ Sukses! Produk "${newName}" dan ${formattedVariants.length} varian berhasil ditambahkan ke database.`);
  };

  // Filter products based on search query
  const filteredProducts = products.filter(p => {
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.variants.some(v => v.name.toLowerCase().includes(q) || v.sku.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex flex-col gap-6" id="inventory-container">
      
      {/* HEADER ACTION CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-600 animate-pulse" />
            <span>Stok Barang &amp; Manajemen Varian Produk</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">Kelola SKU induk, harga jual, dan sebaran stok varian omnichannel secara terpusat</p>
        </div>

        <button
          onClick={() => {
            setIsModalOpen(true);
            resetForm();
          }}
          className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
          id="btn-trigger-add-product"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk Baru</span>
        </button>
      </div>

      {/* FILTER SEARCH STRIP */}
      <div className="relative bg-white rounded-xl border border-slate-200/80 p-2 text-xs flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 absolute left-4.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Cari SKU utama, nama produk, atau variasi..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-8 pr-4 py-2 bg-slate-50 border border-slate-150 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 font-medium"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="p-1 hover:bg-slate-100 rounded-full"
          >
            <X className="w-3.5 h-3.5 text-slate-400" />
          </button>
        )}
      </div>

      {/* PRODUCTS & VARIANTS MASTER TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 font-bold font-mono text-[10px] uppercase text-slate-700">
              <tr>
                <th className="p-4 pl-6">ID / SKU Utama</th>
                <th className="p-4">Nama Produk Pokok</th>
                <th className="p-4">Varian &amp; SKU Varian</th>
                <th className="p-4 text-right">Harga Satuan</th>
                <th className="p-4 text-center">Stok Fisik</th>
                <th className="p-4 text-center">Batas Aman ROP</th>
                <th className="p-4 pr-6">Status Gudang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400">
                    <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <span className="font-semibold block">Tidak Ada Produk Ditemukan</span>
                    <span className="text-[11px] text-slate-400 mt-1 block">Silakan tambahkan produk baru atau ubah filter pencarian Anda.</span>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => {
                  return prod.variants.map((v, vidx) => {
                    const isAlert = v.stock <= v.reorderPoint;
                    const priceFormatted = (v.priceOverride || prod.price).toLocaleString('id-ID');
                    
                    return (
                      <tr 
                        key={v.id} 
                        className={`hover:bg-slate-50/40 transition-colors ${
                          vidx % 2 === 0 ? 'bg-white' : 'bg-slate-50/10'
                        } ${isAlert ? 'bg-rose-50/10 hover:bg-rose-50/20' : ''}`}
                      >
                        {/* Parent product details rendered only on the first variant row */}
                        {vidx === 0 ? (
                          <>
                            <td 
                              className="p-4 pl-6 font-mono font-bold text-slate-900 align-top" 
                              rowSpan={prod.variants.length}
                            >
                              <div className="flex flex-col gap-1">
                                <span className="bg-slate-100 border border-slate-200 text-slate-800 px-2 py-0.5 rounded-md text-[10px] w-fit font-bold">
                                  {prod.sku}
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium">induk: {prod.id}</span>
                              </div>
                            </td>
                            <td 
                              className="p-4 font-extrabold text-slate-900 border-r border-slate-100 align-top"
                              rowSpan={prod.variants.length}
                            >
                              <div className="flex flex-col gap-0.5 max-w-xs">
                                <span className="text-xs sm:text-sm font-black text-slate-900 tracking-tight leading-snug">
                                  {prod.name}
                                </span>
                                <span className="text-[10px] text-indigo-600 font-bold flex items-center gap-1 mt-1">
                                  <Layers className="w-3 h-3" /> {prod.variants.length} SKU Variasi
                                </span>
                              </div>
                            </td>
                          </>
                        ) : null}

                        {/* Variant Details */}
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-800 text-xs">{v.name}</span>
                            <span className="font-mono text-[10px] text-slate-400 mt-0.5">SKU: {v.sku}</span>
                          </div>
                        </td>

                        {/* Price */}
                        <td className="p-4 text-right font-mono font-bold text-slate-900">
                          Rp {priceFormatted}
                        </td>

                        {/* Stock status details */}
                        <td className="p-4 text-center">
                          <div className="flex flex-col items-center gap-1.5">
                            <span className={`font-mono font-black text-xs px-2.5 py-0.5 rounded-md ${
                              isAlert ? 'bg-rose-100 text-rose-700 font-black animate-pulse' : 'bg-slate-100 text-slate-800'
                            }`}>
                              Total: {v.stock} unit
                            </span>
                            
                            {/* Colorful Stocks Split per platform */}
                            <div className="flex gap-1 justify-center text-[9px] font-bold font-mono">
                              <span className="bg-orange-50 border border-orange-205 text-orange-655 text-orange-600 px-1 rounded" title="Stok Shopee">
                                SP: {v.shopeeStock || 0}
                              </span>
                              <span className="bg-emerald-50 border border-emerald-205 text-emerald-655 text-emerald-600 px-1 rounded" title="Stok Tokopedia">
                                TP: {v.tokopediaStock || 0}
                              </span>
                              <span className="bg-rose-50 border border-rose-205 text-rose-655 text-rose-600 px-1 rounded" title="Stok TikTok Shop">
                                TK: {v.tiktokStock || 0}
                              </span>
                            </div>

                            <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
                              <div 
                                style={{ width: `${Math.min((v.stock / (v.reorderPoint * 2.5)) * 100, 100)}%` }} 
                                className={`h-full ${isAlert ? 'bg-rose-500' : 'bg-emerald-500'}`}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Reorder Point */}
                        <td className="p-4 text-center font-mono text-slate-500 font-bold">
                          {v.reorderPoint} unit
                        </td>

                        {/* Alarm Warehouse limit check */}
                        <td className="p-4 pr-6">
                          {isAlert ? (
                            <span className="px-2 py-0.5 bg-red-50 border border-red-100 text-red-700 text-[10px] rounded-full font-bold flex items-center gap-1 w-fit">
                              <AlertTriangle className="w-3 h-3 text-red-500 animate-bounce" />
                              <span>Urgen Re-Stock</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] rounded-full font-bold flex items-center gap-1 w-fit">
                              <Check className="w-3 h-3 text-emerald-600 font-bold" />
                              <span>Stok Terpenuhi</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  });
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* POP-UP MODAL OVERLAY FORM: + TAMBAH PRODUK BARU */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="add-product-modal-container">
          
          {/* Backdrop dismiss */}
          <div className="absolute inset-0" onClick={() => setIsModalOpen(false)} />

          <div className="relative bg-white w-full max-w-xl rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col transform transition-all animate-scale-up" id="product-form-box">
            
            {/* Upper static accent strip */}
            <div className="h-2.5 w-full bg-indigo-600" />

            {/* Modal Title header */}
            <div className="px-6 py-5 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
                  <Package className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight leading-none">
                    Tambah SKU Produk Utama &amp; Varian
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">Daftarkan varian produk omnichannel Anda ke database central</p>
                </div>
              </div>

              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-full transition"
                id="btn-close-product-form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable form container */}
            <form onSubmit={handleSubmit}>
              <div className="p-6 overflow-y-auto max-h-[70vh] flex flex-col gap-4 font-sans text-xs sm:text-sm text-slate-700 leading-relaxed">
                
                {/* section: master products details */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 flex flex-col gap-3">
                  <span className="text-[10px] font-bold text-slate-450 text-indigo-600 uppercase tracking-wider block">1. Informasi Produk Utama (Parent)</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">SKU Induk (Parent Sku):</label>
                      <input
                        type="text"
                        required
                        placeholder="MIsal: SB-BOTOL"
                        value={newSku}
                        onChange={(e) => handleProductSkuChange(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Harga Jual Pokok (Rp):</label>
                      <input
                        type="number"
                        required
                        min={0}
                        placeholder="Misal: 25000"
                        value={newPrice || ''}
                        onChange={(e) => setNewPrice(Number(e.target.value))}
                        className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Nama Produk Induk:</label>
                    <input
                      type="text"
                      required
                      placeholder="Misal: Sambal Botol Rumahan Premium"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* section: variant items configurations */}
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center bg-slate-100/50 p-2.5 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">2. Konfigurasi SKU Varian / Varian</span>
                    <button
                      type="button"
                      onClick={handleAddVariantInput}
                      className="text-[10px] bg-indigo-55 bg-indigo-600 text-white font-bold py-1 px-3 rounded-lg flex items-center gap-1 shadow-sm hover:bg-indigo-700 transition"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Tambah Baris Varian</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-3.5 max-h-[240px] overflow-y-auto pr-1">
                    {variantInputs.map((vInput, vidx) => (
                      <div 
                        key={vidx}
                        className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col gap-2 relative group"
                      >
                        {/* Delete variant sign */}
                        <button
                          type="button"
                          onClick={() => handleRemoveVariantInput(vidx)}
                          className="absolute -top-2 -right-2 p-1.5 bg-rose-100 text-rose-600 rounded-full hover:bg-rose-250 hover:bg-rose-200 border border-rose-200 transition"
                        >
                          <X className="w-3 h-3" />
                        </button>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">SKU Varian ({vidx + 1}):</label>
                            <input
                              type="text"
                              required
                              placeholder="Misal: SB-BOTOL-250"
                              value={vInput.sku}
                              onChange={(e) => handleVariantChange(vidx, 'sku', e.target.value)}
                              className="w-full border border-slate-250 border-slate-205 rounded-lg px-2 py-1 text-[11px] text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">Nama Varian / Ukuran:</label>
                            <input
                              type="text"
                              required
                              placeholder="Misal: Kemasan Jar 250gr"
                              value={vInput.name}
                              onChange={(e) => handleVariantChange(vidx, 'name', e.target.value)}
                              className="w-full border border-slate-250 border-slate-205 rounded-lg px-2 py-1 text-[11px] text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-orange-600 block mb-1">Stok Shopee:</label>
                            <input
                              type="number"
                              required
                              min={0}
                              value={vInput.shopeeStock}
                              onChange={(e) => handleVariantChange(vidx, 'shopeeStock', Number(e.target.value))}
                              className="w-full border border-orange-200 bg-orange-50/20 rounded-lg px-2 py-1 text-[11px] text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-orange-500"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-emerald-600 block mb-1">Stok Tokopedia:</label>
                            <input
                              type="number"
                              required
                              min={0}
                              value={vInput.tokopediaStock}
                              onChange={(e) => handleVariantChange(vidx, 'tokopediaStock', Number(e.target.value))}
                              className="w-full border border-emerald-200 bg-emerald-50/20 rounded-lg px-2 py-1 text-[11px] text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-rose-600 block mb-1">Stok TikTok:</label>
                            <input
                              type="number"
                              required
                              min={0}
                              value={vInput.tiktokStock}
                              onChange={(e) => handleVariantChange(vidx, 'tiktokStock', Number(e.target.value))}
                              className="w-full border border-rose-200 bg-rose-50/20 rounded-lg px-2 py-1 text-[11px] text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-rose-500"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-indigo-600 block mb-1">Batas ROP:</label>
                            <input
                              type="number"
                              required
                              min={0}
                              value={vInput.reorderPoint}
                              onChange={(e) => handleVariantChange(vidx, 'reorderPoint', Number(e.target.value))}
                              className="w-full border border-indigo-200 bg-indigo-50/20 rounded-lg px-2 py-1 text-[11px] text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>

                </div>

              </div>

              {/* Action Buttons footer */}
              <div className="px-6 py-4.5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-200 hover:bg-slate-250 text-slate-700 font-bold py-2.5 px-5 rounded-xl text-xs transition active:scale-[0.98]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-750 text-white font-bold py-2.5 px-5 rounded-xl text-xs transition active:scale-[0.98] shadow"
                  id="btn-add-product-submit"
                >
                  Simpan Produk Baru
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
