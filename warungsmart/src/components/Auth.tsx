/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Lock, 
  Mail, 
  Store, 
  User, 
  Phone, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  EyeOff,
  UserPlus
} from 'lucide-react';

export interface UserProfile {
  name: string;
  storeName: string;
  email: string;
  phone: string;
  address: string;
  industry: string;
}

interface AuthProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  
  // Registration and login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('Jl. Raya Diponegoro No. 84, Jakarta Pusat');
  const [industry, setIndustry] = useState('Makanan & Minuman (F&B)');
  
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Default login demo credentials
  const DEFAULT_EMAIL = 'owner@warungsmart.id';
  const DEFAULT_PASS = 'admin123';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError('Harap isi alamat email dan kata sandi Anda.');
      return;
    }

    // Retrieve from localStorage or match default credentials
    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const matchedUser = registeredUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (matchedUser) {
      onLoginSuccess({
        name: matchedUser.name,
        storeName: matchedUser.storeName,
        email: matchedUser.email,
        phone: matchedUser.phone || '0812-3456-7890',
        address: matchedUser.address || address,
        industry: matchedUser.industry || industry
      });
    } else if (email.toLowerCase() === DEFAULT_EMAIL && password === DEFAULT_PASS) {
      onLoginSuccess({
        name: 'Natasya Olivia',
        storeName: 'Warung Olivia Premium',
        email: DEFAULT_EMAIL,
        phone: '0812-9876-5432',
        address: 'Rukan Orchard Blok C-12, Green Lake City, Tangerang',
        industry: 'Camilan Kue Kering'
      });
    } else {
      setError('Kredensial tidak cocok. Gunakan akun default owner@warungsmart.id / admin123 atau daftarkan akun baru Anda.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email.trim() || !password.trim() || !name.trim() || !storeName.trim() || !phone.trim()) {
      setError('Semua kolom pendaftaran wajib diisi secara lengkap.');
      return;
    }

    if (password.length < 6) {
      setError('Kata sandi harus terdiri dari minimal 6 karakter.');
      return;
    }

    // Save user profile locally
    const registeredUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const isExist = registeredUsers.some((u: any) => u.email.toLowerCase() === email.toLowerCase()) || email.toLowerCase() === DEFAULT_EMAIL;
    
    if (isExist) {
      setError('Alamat email tersebut sudah terdaftar di database sistem kami.');
      return;
    }

    const newUser = {
      email,
      password,
      name,
      storeName,
      phone,
      address,
      industry
    };

    registeredUsers.push(newUser);
    localStorage.setItem('registered_users', JSON.stringify(registeredUsers));

    setSuccessMsg('Pendaftaran Akun Baru Berhasil! Silakan masuk dengan kredensial baru Anda.');
    setIsRegistering(false);
    setPassword('');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 font-sans antialiased">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden flex flex-col">
        
        {/* Decorative Top Accent Banner */}
        <div className="bg-slate-900 px-6 py-8 text-white relative flex flex-col items-center text-center overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 rounded-full blur-3xl opacity-20 -mr-10 -mt-10" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-20 -ml-10 -mb-10" />
          
          <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg border border-emerald-450 mb-3 rotate-[-3deg]">
            <Store className="w-6 h-6 text-slate-950" />
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white uppercase font-sans">
            Warung<span className="text-emerald-400">Smart</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Portal Digitalisasi UMKM Omnichannel &amp; NLP Customer Feedback Management
          </p>
        </div>

        {/* Form Body Context */}
        <div className="p-6 sm:p-8 flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-slate-800">
              {isRegistering ? 'Daftar Akun Mitra' : 'Masuk Dashboard'}
            </h2>
            <button
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError(null);
                setSuccessMsg(null);
              }}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline transition-all"
            >
              {isRegistering ? 'Sudah punya akun? Masuk' : 'Daftar baru disini'}
            </button>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-3.5 flex sm:items-start gap-2.5 text-xs text-rose-800 mb-5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3.5 flex sm:items-start gap-2.5 text-xs text-emerald-800 mb-5 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Core Forms */}
          {!isRegistering ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              
              <div>
                <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">ALAMAT EMAIL:</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="owner@warungsmart.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                    id="login-email"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">KATA SANDI:</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-10 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                    id="login-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-amber-50 rounded-xl border border-amber-100 p-3 mt-1">
                <p className="text-[10px] text-amber-800 leading-relaxed">
                  💡 <b>Pilihan Akun Demo Instan:</b><br />
                  Email: <code className="font-bold underline">owner@warungsmart.id</code><br />
                  Sandi: <code className="font-bold underline">admin123</code>
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs shadow-md transition-all mt-3 active:scale-[0.98]"
                id="btn-login-submit"
              >
                <span>Masuk Aplikasi</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">NAMA LENGKAP:</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Nama Owner"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8.5 pl-8 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                      id="reg-name"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">NAMA TOKO/WARUNG:</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Store className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="WS Makmur"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                      id="reg-store"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">NOMOR WA/CELL:</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Phone className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="08123456789"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                      id="reg-phone"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">KATEGORI INDUSTRI:</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-705 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition font-medium"
                    id="reg-industry"
                  >
                    <option value="Makanan & Minuman (F&B)">Snack &amp; F&amp;B</option>
                    <option value="Pakaian / Glamour">Kecantikan &amp; Kosmetik</option>
                    <option value="Kerajinan Rumah Tangga">Kerajinan Seni</option>
                    <option value="Sembako Grosir">Kelontong Sembako</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">ALAMAT DETAIL:</label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none font-sans"
                  placeholder="Alamat fisik warung/dapur produksi..."
                  id="reg-address"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">ALAMAT EMAIL (UNTUK LOGIN):</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="email@tokoanda.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    id="reg-email"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-505 text-slate-500 block mb-1">BUAT KATA SANDI:</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Min 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    id="reg-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs shadow-md transition-all mt-2"
                id="btn-register-submit"
              >
                <UserPlus className="w-4 h-4" />
                <span>Daftar Sekarang &amp; Aktivasi</span>
              </button>

            </form>
          )}

        </div>

        {/* Brand foot */}
        <div className="bg-slate-50 px-6 py-4.5 text-center text-[10px] text-slate-400 border-t border-slate-100 font-mono">
          <span>WarungSmart Ecosystem v2.8.5 Secured</span>
        </div>

      </div>
    </div>
  );
}
