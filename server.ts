import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize data directory and file
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "plans.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Helper to read plans
function readPlans() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading plans:", error);
    return [];
  }
}

// Helper to write plans
function writePlans(plans: any) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(plans, null, 2));
  } catch (error) {
    console.error("Error writing plans:", error);
  }
}

// Initialize Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY tidak dikonfigurasi. Harap masukkan API Key Anda di panel Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// SCHEMA UNTUK GENERATOR BUSINESS PLAN GEMINI API
const businessPlanResponseSchema = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: {
      type: Type.STRING,
      description: "Ringkasan eksekutif profesional, menarik minat investor, singkat namun padat."
    },
    businessDescription: {
      type: Type.STRING,
      description: "Deskripsi mendalam mengenai visi, misi, nilai utama, bentuk badan usaha, dan analisis SWOT singkat."
    },
    marketAnalysis: {
      type: Type.STRING,
      description: "Analisis pasar detail yang menggambarkan kondisi target pasar, demografi, kompetitor, serta tren pasar terkini."
    },
    marketingPlan: {
      type: Type.STRING,
      description: "Strategi pemasaran taktis meliputi pricing, promosi, distribusi, dan positioning produk."
    },
    operationalPlan: {
      type: Type.STRING,
      description: "Penjelasan operasional harian, tata cara produksi, kebutuhan peralatan, manajemen staf, dan logistik."
    },
    fundingUsage: {
      type: Type.STRING,
      description: "Rencana keuangan, kebutuhan modal awal, rincian pengeluaran modal, BEP, dan estimasi keuntungan bulanan."
    },
    conclusion: {
      type: Type.STRING,
      description: "Langkah penutup taktis dan ringkasan nilai komersial yang menyimpulkan kelayakan bisnis ini."
    }
  },
  required: [
    "executiveSummary",
    "businessDescription",
    "marketAnalysis",
    "marketingPlan",
    "operationalPlan",
    "fundingUsage",
    "conclusion"
  ]
};

// ENDPOINT API

// 1. Generate Business Plan menggunakan Gemini AI
app.post("/api/generate-plan", async (req, res) => {
  try {
    const {
      businessName,
      productType,
      targetMarket,
      usp,
      initialCapital,
      marketingStrategy,
      location
    } = req.body;

    if (!businessName || !productType || !targetMarket || !usp || !initialCapital || !marketingStrategy || !location) {
      return res.status(400).json({ error: "Semua field form input wajib diisi." });
    }

    const ai = getGeminiClient();

    const prompt = `Anda adalah seorang konsultan bisnis profesional senior dan ahli strategi bisnis ventura.
Buatlah rencana bisnis (Business Plan) yang sangat komprehensif, logis, realistis, dan detail dalam Bahasa Indonesia untuk bisnis berikut ini:

- Nama Usaha: ${businessName}
- Jenis Produk/Jasa: ${productType}
- Target Pasar: ${targetMarket}
- Keunggulan Produk (USP): ${usp}
- Modal Awal: Rp ${Number(initialCapital).toLocaleString('id-ID')}
- Strategi Pemasaran Utama: ${marketingStrategy}
- Lokasi Usaha: ${location}

Berikan output berupa struktur JSON dengan format yang sesuai dengan skema yang telah ditentukan. Pastikan bahasa yang Anda gunakan formal, menggugah, profesional, mudah dipahami mahasiswa dan UMKM, serta penuh wawasan praktis. Catatan: Buat visualisasi data keuangan (rincian anggaran modal awal) yang logis dan relevan sesuai jumlah modal yang diberikan.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah asisten AI Konsultan Bisnis profesional yang hanya berkomunikasi dalam Bahasa Indonesia yang baku dan persuasif bisnis.",
        responseMimeType: "application/json",
        responseSchema: businessPlanResponseSchema,
        temperature: 0.7,
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gagal menerima hasil dari model AI Gemini.");
    }

    const generatedData = JSON.parse(resultText);
    res.json(generatedData);
  } catch (error: any) {
    console.error("Error generating business plan:", error);
    res.status(500).json({ error: error.message || "Gagal membuat Business Plan." });
  }
});

// 2. Ambil Semua Business Plan (Daftar Plans - Admin & Mahasiswa)
app.get("/api/plans", (req, res) => {
  try {
    const plans = readPlans();
    res.json(plans);
  } catch (error: any) {
    res.status(500).json({ error: "Gagal memproses data rencana bisnis." });
  }
});

// 3. Ambil Detail Business Plan Tunggal
app.get("/api/plans/:id", (req, res) => {
  try {
    const plans = readPlans();
    const plan = plans.find((p: any) => p.id === req.params.id);
    if (!plan) {
      return res.status(404).json({ error: "Rencana bisnis tidak ditemukan." });
    }
    res.json(plan);
  } catch (error: any) {
    res.status(500).json({ error: "Gagal memproses detail rencana bisnis." });
  }
});

// 4. Simpan Business Plan Baru ke Database (Local JSON)
app.post("/api/plans", (req, res) => {
  try {
    const plans = readPlans();
    const newPlan = {
      id: "plan_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    plans.push(newPlan);
    writePlans(plans);
    res.status(201).json(newPlan);
  } catch (error: any) {
    res.status(500).json({ error: "Gagal menyimpan rencana bisnis." });
  }
});

// 5. Update Rencana Bisnis
app.put("/api/plans/:id", (req, res) => {
  try {
    const plans = readPlans();
    const index = plans.findIndex((p: any) => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: "Rencana bisnis tidak ditemukan." });
    }
    const updatedPlan = {
      ...plans[index],
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    plans[index] = updatedPlan;
    writePlans(plans);
    res.json(updatedPlan);
  } catch (error: any) {
    res.status(500).json({ error: "Gagal memperbarui rencana bisnis." });
  }
});

// 6. Hapus Rencana Bisnis
app.delete("/api/plans/:id", (req, res) => {
  try {
    const plans = readPlans();
    const filtered = plans.filter((p: any) => p.id !== req.params.id);
    if (plans.length === filtered.length) {
      return res.status(404).json({ error: "Rencana bisnis tidak ditemukan." });
    }
    writePlans(filtered);
    res.json({ message: "Berhasil menghapus rencana bisnis." });
  } catch (error: any) {
    res.status(500).json({ error: "Gagal menghapus rencana bisnis." });
  }
});


// Integritas Vite untuk Front-End React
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
