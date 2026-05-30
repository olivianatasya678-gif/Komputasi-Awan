/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  X, 
  Sparkles, 
  Smile, 
  Frown, 
  Meh, 
  CheckCircle2, 
  AlertTriangle,
  Zap,
  Info,
  Server,
  Activity
} from 'lucide-react';

export interface ModalContent {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'success' | 'info' | 'error' | 'sentiment_result' | 'concurrency_result';
  extraData?: any; // Contains extra results for customized rendering!
}

interface ResultModalProps {
  modal: ModalContent;
  onClose: () => void;
}

export default function ResultModal({ modal, onClose }: ResultModalProps) {
  if (!modal.isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in" id="result-modal-container">
      
      {/* Absolute Backdrop close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Main container */}
      <div className="relative bg-white w-full max-w-lg rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col transform transition-all animate-scale-up" id="modal-box">
        
        {/* Animated Accent Bar */}
        <div className={`h-2.5 w-full ${
          modal.type === 'success' ? 'bg-emerald-500' :
          modal.type === 'error' ? 'bg-rose-500' :
          modal.type === 'sentiment_result' ? 'bg-indigo-500' : 'bg-slate-700'
        }`} />

        {/* Modal Header */}
        <div className="px-6 py-5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl border ${
              modal.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
              modal.type === 'error' ? 'bg-rose-50 border-rose-100 text-rose-600' :
              modal.type === 'sentiment_result' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' : 'bg-slate-50 border-slate-205 text-slate-600'
            }`}>
              {modal.type === 'success' && <CheckCircle2 className="w-5 h-5 animate-pulse" />}
              {modal.type === 'error' && <AlertTriangle className="w-5 h-5" />}
              {modal.type === 'sentiment_result' && <Sparkles className="w-5 h-5 text-amber-505 text-indigo-501" />}
              {modal.type === 'info' && <Info className="w-5 h-5" />}
              {modal.type === 'concurrency_result' && <Activity className="w-5 h-5 text-sky-600" />}
            </div>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight leading-tight">
              {modal.title}
            </h3>
          </div>

          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-full transition"
            id="btn-close-modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content body */}
        <div className="p-6 overflow-y-auto max-h-[80vh] flex flex-col gap-4 text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
          
          <p className="font-medium text-slate-600">{modal.message}</p>

          {/* CUSTOM RENDERING FOR AI SENTIMENT RESPONSE */}
          {modal.type === 'sentiment_result' && modal.extraData && (
            <div className="flex flex-col gap-3 mt-2">
              
              {/* Sentiment block */}
              <div className={`p-4 rounded-xl border flex gap-3 ${
                modal.extraData.sentiment === 'positive' ? 'bg-emerald-50 text-emerald-950 border-emerald-100' :
                modal.extraData.sentiment === 'negative' ? 'bg-rose-50 text-rose-950 border-rose-100' :
                'bg-amber-50 text-amber-950 border-amber-100'
              }`}>
                <div className="shrink-0">
                  {modal.extraData.sentiment === 'positive' && <Smile className="w-10 h-10 text-emerald-600" />}
                  {modal.extraData.sentiment === 'negative' && <Frown className="w-10 h-10 text-rose-600" />}
                  {modal.extraData.sentiment === 'neutral' && <Meh className="w-10 h-10 text-amber-600" />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-black text-xs sm:text-sm uppercase tracking-wide">
                      Sentimen: {modal.extraData.sentiment === 'positive' ? 'POSITIF (PUJIAN)' : modal.extraData.sentiment === 'negative' ? 'NEGATIF (KELUHAN)' : 'NETRAL'}
                    </span>
                    <span className="text-[10px] bg-white/80 border px-1.5 py-0.5 rounded font-mono font-bold">
                      Akurasi {Number((modal.extraData.confidence * 100).toFixed(0))}%
                    </span>
                  </div>
                  <p className="text-xs font-semibold leading-relaxed">
                    {modal.extraData.explanation}
                  </p>
                </div>
              </div>

              {/* Extra parsed details of Cluster */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150">
                  <span className="text-[9px] font-bold text-slate-400 block uppercase mb-1">Kategori Klaster / Topik</span>
                  <span className="font-bold text-indigo-900 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded text-xs block w-fit">
                    🏷️ {modal.extraData.topic}
                  </span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150">
                  <span className="text-[9px] font-bold text-slate-400 block uppercase mb-1">Metadata Sumber</span>
                  <span className="font-mono text-slate-600 font-bold block">
                    ID Transaksi: {modal.extraData.revId || 'REV-GEN'}
                  </span>
                </div>
              </div>

              {/* Keyphrase list */}
              {modal.extraData.keywords && modal.extraData.keywords.length > 0 && (
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 flex flex-col gap-1.5">
                  <span className="text-[9px] font-bold text-slate-400 block uppercase">Kata Kunci Hasil Ekstraksi NLP:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {modal.extraData.keywords.map((kw: string, kix: number) => (
                      <span key={kix} className="bg-white text-indigo-700 border border-indigo-100 px-2.5 py-0.5 rounded text-[10px] font-bold font-mono">
                        #{kw.toLowerCase()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* CUSTOM RENDERING FOR THE SIMULATION RESULT */}
          {modal.type === 'concurrency_result' && modal.extraData && (
            <div className="flex flex-col gap-3 mt-2">
              <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800 font-mono text-[11.5px] leading-relaxed flex flex-col gap-1.5 shadow-inner">
                <div className="flex justify-between border-b border-slate-800 pb-1.5 mb-1 text-slate-400 text-[10px] font-bold">
                  <span>PARAMETER LOKAL</span>
                  <span>KONFIGURASI</span>
                </div>
                <div className="flex justify-between">
                  <span>Mode Pencegahan:</span>
                  <span className="font-bold text-emerald-400 uppercase">{modal.extraData.mode}</span>
                </div>
                <div className="flex justify-between">
                  <span>Stok Awal Fisik:</span>
                  <span className="font-bold">{modal.extraData.initialStock} unit</span>
                </div>
                <div className="flex justify-between">
                  <span>Thread Shopee:</span>
                  <span className="font-bold text-orange-400">Beli {modal.extraData.shopeeQty}</span>
                </div>
                <div className="flex justify-between">
                  <span>Thread TikTok Shop:</span>
                  <span className="font-bold text-indigo-400">Beli {modal.extraData.tiktokQty}</span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-1.5 mt-1 text-emerald-400">
                  <span>Stok Akhir database:</span>
                  <span className="font-bold text-base">{modal.extraData.finalStock} unit</span>
                </div>
              </div>

              <div className={`p-4 rounded-xl border flex gap-3 text-xs ${
                modal.extraData.isCorrupted ? 'bg-red-50 border-red-100 text-red-955' : 'bg-emerald-50 border-emerald-100 text-emerald-955'
              }`}>
                <div className="shrink-0 mt-0.5">
                  {modal.extraData.isCorrupted ? <AlertTriangle className="w-5 h-5 text-red-550 text-red-600 animate-bounce" /> : <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                </div>
                <div>
                  <span className="font-black block mb-1">
                    {modal.extraData.isCorrupted ? '⚠️ TERJADI KEBOCORAN / KORUPSI STOK!' : '✅ TRANSAKSI SINKRONISASI DIJAMIN AMAN'}
                  </span>
                  <span>{modal.extraData.conclusion}</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Action footer */}
        <div className="px-6 py-4.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-5 rounded-xl text-xs transition active:scale-[0.98]"
            id="btn-modal-dismiss"
          >
            Mengerti &amp; Tutup
          </button>
        </div>

      </div>
    </div>
  );
}
