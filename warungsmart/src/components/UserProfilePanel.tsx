/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, 
  Store, 
  Mail, 
  Phone, 
  MapPin, 
  Tag, 
  ShieldCheck, 
  Check, 
  Save, 
  LogOut, 
  ShoppingBag,
  Bell,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { UserProfile } from './Auth';

interface UserProfilePanelProps {
  user: UserProfile;
  ordersCount: number;
  materialsCount: number;
  onUpdateUser: (updated: UserProfile) => void;
  onLogout: () => void;
  showModalTrigger: (title: string, msg: string, type: 'success' | 'info') => void;
}

export default function UserProfilePanel({ 
  user, 
  ordersCount, 
  materialsCount, 
  onUpdateUser, 
  onLogout,
  showModalTrigger
}: UserProfilePanelProps) {
  const [name, setName] = useState(user.name);
  const [storeName, setStoreName] = useState(user.storeName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [address, setAddress] = useState(user.address);
  const [industry, setIndustry] = useState(user.industry);
  
  // Omnichannel integration status checkboxes for user experience
  const [activeShopee, setActiveShopee] = useState(true);
  const [activeTokopedia, setActiveTokopedia] = useState(true);
  const [activeTikTok, setActiveTikTok] = useState(true);
  const [activeWA, setActiveWA] = useState(true);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      name,
      storeName,
      email,
      phone,
      address,
      industry
    });
    
    // Trigger the nice popup requested!
    showModalTrigger(
      'Akun & Pengaturan Profil Berhasil Diperbarui',
      `Selamat! Detail dari Toko Anda "${storeName}" sudah termutakhirkan dalam sirkulasi cloud sistem WarungSmart secara tersentralisasi.`,
      'success'
    );
  };

  return (
    <div id="user-profile-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT: Mini Badge Account Card with Omnichannel Sync Indicators */}
      <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
        <div className="flex flex-col items-center text-center">
          {/* Visual Avatar with user initials */}
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl shadow-lg flex items-center justify-center text-slate-950 text-3xl font-black border-4 border-white ring-4 ring-emerald-500/10 mb-4 rotate-[-3deg] hover:rotate-0 transition-transform duration-300">
            {storeName ? storeName.substring(0, 2).toUpperCase() : 'WS'}
          </div>

          <h3 className="text-lg font-black text-slate-900 tracking-tight">{storeName}</h3>
          <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full font-mono mt-1 uppercase">
            {industry}
          </span>

          <p className="text-xs text-slate-400 mt-3 font-sans max-w-xs px-2">
            Terdaftar di platform digital WarungSmart sejak 2026. Mengelola {ordersCount} transaksi omni-channel tersentralisasi.
          </p>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-2 w-full mt-6 bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <div className="text-center">
              <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">TRANSAKSI</span>
              <span className="text-lg font-black font-mono text-slate-800">{ordersCount}</span>
            </div>
            <div className="text-center border-l border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-mono font-bold block">BAHAN BAKU</span>
              <span className="text-lg font-black font-mono text-slate-800">{materialsCount}</span>
            </div>
          </div>
        </div>

        {/* Integration Sync Toggles */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-3 text-center sm:text-left">
            Saluran Sinkron Aktif (Omnichannel)
          </span>
          <div className="flex flex-col gap-2 bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${activeShopee ? 'bg-orange-500' : 'bg-slate-300'}`} />
                Shopee Seller Sync
              </span>
              <input 
                type="checkbox" 
                checked={activeShopee} 
                onChange={(e) => setActiveShopee(e.target.checked)} 
                className="rounded text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${activeTokopedia ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                Tokopedia Partner Link
              </span>
              <input 
                type="checkbox" 
                checked={activeTokopedia} 
                onChange={(e) => setActiveTokopedia(e.target.checked)} 
                className="rounded text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${activeTikTok ? 'bg-slate-900' : 'bg-slate-300'}`} />
                TikTok Shop API Feed
              </span>
              <input 
                type="checkbox" 
                checked={activeTikTok} 
                onChange={(e) => setActiveTikTok(e.target.checked)} 
                className="rounded text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
              <span className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${activeWA ? 'bg-blue-505 bg-blue-500' : 'bg-slate-300'}`} />
                WhatsApp Direct Message
              </span>
              <input 
                type="checkbox" 
                checked={activeWA} 
                onChange={(e) => setActiveWA(e.target.checked)} 
                className="rounded text-emerald-500 focus:ring-emerald-500 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Logout Trigger button */}
        <div className="mt-6">
          <button
            onClick={onLogout}
            className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs transition active:scale-[0.98]"
            id="btn-logout-trigger"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Sesi Toko (Log Out)</span>
          </button>
        </div>

      </div>

      {/* RIGHT: Edit form with detailed inputs */}
      <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="border-b border-slate-100 pb-4 mb-6">
          <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-500" />
            Pengaturan Informasi Profil Toko &amp; Akun Owner
          </h4>
          <p className="text-xs text-slate-550 text-slate-400 mt-1">
            Sesuaikan parameter identitas toko Anda demi penyelarasan slip cetak invoice &amp; formulir AI analisis
          </p>
        </div>

        <form onSubmit={handleUpdate} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">NAMA LENGKAP PENGGUNA:</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  id="profile-name"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">NAMA TOKO DIGITAL:</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Store className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  id="profile-store"
                />
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div>
              <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">ALAMAT EMAIL RESMI:</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  id="profile-email"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">NOMOR HP TELEPON (WA):</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  id="profile-phone"
                />
              </div>
            </div>

          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">KATEGORI PILIHAN INDUSTRI:</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Tag className="w-4 h-4" />
              </span>
              <input
                type="text"
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                id="profile-industry"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">ALAMAT FISIK UTAMA GUDANG / WORKSHOP:</label>
            <div className="relative">
              <span className="absolute top-2.5 left-0 pl-3.5 text-slate-400">
                <MapPin className="w-4 h-4" />
              </span>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 font-sans leading-relaxed resize-none"
                id="profile-address"
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex gap-3 text-xs text-slate-600">
            <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-850 text-slate-800 block mb-1">Sertifikasi Keamanan Akun</span>
              <span>Seluruh profil Anda diverifikasi secara otomatis menggunakan enkripsi standard di level database platform WarungSmart. Ganti sandi ditekankan secara reguler demi keamanan operasionali.</span>
            </div>
          </div>

          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs shadow-md transition-all self-end w-full sm:w-auto mt-2 cursor-pointer"
            id="btn-update-profile"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan Akun</span>
          </button>
        </form>
      </div>

    </div>
  );
}
