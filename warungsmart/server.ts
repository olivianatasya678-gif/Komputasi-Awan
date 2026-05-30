/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON requests
app.use(express.json());

// Lazy-initialized Gemini client ensuring we do not crash the app on startup if the key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      console.warn("WARNING: GEMINI_API_KEY is not configured or still a placeholder. Reviews will utilize robust offline fallback taxonomy.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. BACKEND API ROUTE: Indonesian Sentiment & Topic Categorization via Gemini API
app.post("/api/sentiment", async (req, res) => {
  const { reviewText } = req.body;

  if (!reviewText || typeof reviewText !== "string") {
    res.status(400).json({ error: "Kolom reviewText harus disediakan berupa teks Bahasa Indonesia yang valid." });
    return;
  }

  const client = getGeminiClient();

  if (!client) {
    // If key is missing, return fallback simulation flag so client doesn't freeze
    res.json({
      fallback: true,
      error: "Sistem mendeteksi GEMINI_API_KEY belum terkonfigurasi di Secrets. Mengaktifkan mesin klasifikasi fallback terarah..."
    });
    return;
  }

  try {
    const prompt = `Lakukan analisis sentimen mendalam dan pengelompokan topik (clustering) dalam Bahasa Indonesia terhadap ulasan berikut.
Ulasan Pelanggan: "${reviewText}"

Klasifikasikan sentimen menjadi salah satu dari: "positive", "neutral", "negative".
Klasifikasikan topik keluhan/pujian utama menjadi salah satu dari kategori eksklusif ini:
- "Kemasan Rusak" (keluhan kemasan bolong, penyok, hancur, kurang lakban, kardus remuk)
- "Pengiriman Lambat" (keluhan kurir lama, barang terlambat sampai, ekspedisi buruk)
- "Rasa/Kualitas Kurang" (produk tidak enak, anyep, terlalu hambar, kurang sedap)
- "Layanan Ramah" (pujian respon penjual ramah, wa dibalas cepat, seller membantu)
- "Sesuai Deskripsi" (pujian barang cocok, produk original, mantap recommended)
- "Lainnya" (topik umum selain di atas)

Berikan penjelasan ringkas (1 kalimat dalam Bahasa Indonesia) yang menerangkan mengapa Anda memberikan klasifikasi ini, beserta 2 sampai 4 kata kunci khusus yang diekstrak dari teks ulasan tersebut.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah analis sentimen data konsumen senior untuk UMKM Indonesia. Analisis ulasan secara jujur dan berikan klasifikasi sentimen serta topik dalam struktur JSON yang diminta secara konsisten.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: {
              type: Type.STRING,
              description: "Sentimen dominan ulasan: 'positive', 'neutral', atau 'negative'",
            },
            confidence: {
              type: Type.NUMBER,
              description: "Skor confidence berkisar antara 0.0 s.d 1.0",
            },
            topic: {
              type: Type.STRING,
              description: "Label kategori topik hasil clustering (e.g. 'Kemasan Rusak', 'Pengiriman Lambat')",
            },
            explanation: {
              type: Type.STRING,
              description: "Satu kalimat penjelasan klasifikasi dalam Bahasa Indonesia",
            },
            keywords: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING
              },
              description: "Daftar 2 s.d 4 kata kunci pendukung",
            }
          },
          required: ["sentiment", "confidence", "topic", "explanation", "keywords"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    res.status(500).json({ 
      error: "Gagal memproses analisis sentimen AI: " + error.message,
      fallbackNeeded: true
    });
  }
});

// 2. VITE MIDDLEWARE SETUP FOR DEV VS PRODUCTION
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[WarungSmart Server] Listening on http://localhost:${PORT}`);
  });
}

startServer();
