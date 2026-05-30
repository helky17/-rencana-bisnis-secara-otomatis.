import React, { useState } from "react";
import { Sparkles, MapPin, Target, Landmark, HelpCircle, Layers, ShoppingBag } from "lucide-react";

interface PlanFormProps {
  onSubmit: (formData: {
    businessName: string;
    productType: string;
    targetMarket: string;
    usp: string;
    initialCapital: number;
    marketingStrategy: string;
    location: string;
  }) => void;
  isLoading: boolean;
}

const FILL_TEMPLATES = [
  {
    name: "Kedai Kopi Mahasiswa (Kuliner)",
    data: {
      businessName: "Kopi Gembira Bersama",
      productType: "Kuliner Kopi & Roti Bakar",
      targetMarket: "Mahasiswa tingkat akhir, remote workers, warga sekitar kampus jatinangor",
      usp: "Biji kopi lokal Jawa Barat ramah kantong, colokan listrik melimpah di setiap kursi, buka hingga jam 3 dini hari.",
      initialCapital: 15000000,
      marketingStrategy: "Sistem referral kumpulkan stempel, pemasaran mikro-influencer TikTok lokal, diskon khusus selama Pekan UTS/UAS.",
      location: "Ruko Dekat Gerbang Utama Universitas Jatinangor"
    }
  },
  {
    name: "Fashion Ramah Lingkungan (UMKM)",
    data: {
      businessName: "Bumi Rupa EcoWeave",
      productType: "Tas & Aksesoris Serat Bambu",
      targetMarket: "Wanita urban milenial & Gen Z berusia 18-35 tahun, penggiat gaya hidup zero-waste dan sustainable living.",
      usp: "Bahan 100% biodegradable dari bambu lokal hasil binaan petani, menggunakan pewarna alami buah manggis dan kayu secang.",
      initialCapital: 30000000,
      marketingStrategy: "Kampanye trade-in barang bekas, konten transparan ramah lingkungan di Instagram, membuka pop-up booth di Eco-Fest.",
      location: "Sentra Kerajinan Kulit & Serat Alam Mandiri, Sleman, Yogyakarta"
    }
  },
  {
    name: "SaaS Edukasi Bimbel (Digital/Tech)",
    data: {
      businessName: "PintarMandiri AI",
      productType: "Platform Aplikasi Pembelajaran Adaptif",
      targetMarket: "Siswa SMA/SMK sederajat kelas 10-12 yang mempersiapkan ujian masuk PTN mandiri.",
      usp: "Algoritma rekomendasi soal berbasis AI yang otomatis menyesuaikan area kelemahan siswa, harga subscription bulanan di bawah Rp 50.000.",
      initialCapital: 50000000,
      marketingStrategy: "Uji coba gratis UTBK simulasi nasional, komisi afiliasi untuk guru bimbingan konseling di sekolah mitra.",
      location: "Gedung Inkubator Bisnis Kampus ITB, Bandung"
    }
  }
];

export default function PlanForm({ onSubmit, isLoading }: PlanFormProps) {
  const [businessName, setBusinessName] = useState("");
  const [productType, setProductType] = useState("");
  const [targetMarket, setTargetMarket] = useState("");
  const [usp, setUsp] = useState("");
  const [initialCapital, setInitialCapital] = useState<number | "">("");
  const [marketingStrategy, setMarketingStrategy] = useState("");
  const [location, setLocation] = useState("");

  const handleApplyTemplate = (data: typeof FILL_TEMPLATES[0]["data"]) => {
    setBusinessName(data.businessName);
    setProductType(data.productType);
    setTargetMarket(data.targetMarket);
    setUsp(data.usp);
    setInitialCapital(data.initialCapital);
    setMarketingStrategy(data.marketingStrategy);
    setLocation(data.location);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName || !productType || !targetMarket || !usp || !initialCapital || !marketingStrategy || !location) {
      alert("Harap lengkapi semua isian formulir.");
      return;
    }
    onSubmit({
      businessName,
      productType,
      targetMarket,
      usp,
      initialCapital: Number(initialCapital),
      marketingStrategy,
      location
    });
  };

  return (
    <div id="plan-form-card" className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 h-40 w-40 bg-amber-500/5 blur-3xl rounded-full"></div>
      
      <div className="mb-6">
        <h3 className="font-display font-bold text-xl text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          Rencana Bisnis Baru
        </h3>
        <p className="text-neutral-400 text-xs mt-1">
          Lengkapi variabel bisnis di bawah ini untuk memandu asisten AI melahirkan rencana komersial terstruktur dalam hitungan detik.
        </p>
      </div>

      {/* Templates / Demos autofill selection */}
      <div className="mb-6">
        <span className="block text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-2 font-display">
          ⚡ Pilih Templat Cepat (Saran Pengujian):
        </span>
        <div className="flex flex-wrap gap-2">
          {FILL_TEMPLATES.map((tmpl, idx) => (
            <button
              key={idx}
              id={`template-btn-${idx}`}
              type="button"
              onClick={() => handleApplyTemplate(tmpl.data)}
              className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 hover:border-amber-500/40 text-[11px] text-zinc-300 rounded-lg hover:text-amber-400 font-medium transition duration-150 cursor-pointer"
            >
              {tmpl.name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 font-sans">
        {/* Row 1: Nama Usaha */}
        <div>
          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5 font-display flex items-center gap-1.5">
            <ShoppingBag className="w-3 h-3 text-amber-500/80" /> Nama Usaha
          </label>
          <input
            type="text"
            id="input-business-name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
            placeholder="Contoh: Kopi Sinar Harmoni"
            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-150"
          />
        </div>

        {/* Row 2: Jenis Produk & Modal Awal */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5 font-display flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-amber-500/80" /> Jenis Produk / Jasa
            </label>
            <input
              type="text"
              id="input-product-type"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              required
              placeholder="Contoh: Kuliner Kopi Organik"
              className="w-full bg-neutral-950/60 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-150"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5 font-display flex items-center gap-1.5">
              <Landmark className="w-3 h-3 text-amber-500/80" /> Modal Awal (Rupiah)
            </label>
            <input
              type="number"
              id="input-initial-capital"
              value={initialCapital}
              onChange={(e) => setInitialCapital(e.target.value === "" ? "" : Number(e.target.value))}
              required
              min="1000"
              placeholder="Contoh: 15000000"
              className="w-full bg-neutral-950/60 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-150 font-mono"
            />
          </div>
        </div>

        {/* Row 3: Target Pasar */}
        <div>
          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5 font-display flex items-center gap-1.5">
            <Target className="w-3 h-3 text-amber-500/80" /> Target Pasar Utama
          </label>
          <input
            type="text"
            id="input-target-market"
            value={targetMarket}
            onChange={(e) => setTargetMarket(e.target.value)}
            required
            placeholder="Contoh: Mahasiswa & pekerja muda sekitar bandung kota"
            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-150"
          />
        </div>

        {/* Row 4: Keunggulan Produk / USP */}
        <div>
          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5 font-display flex items-center gap-1.5">
            <HelpCircle className="w-3 h-3 text-amber-500/80" /> Keunggulan Utama (USP)
          </label>
          <textarea
            id="input-usp"
            value={usp}
            onChange={(e) => setUsp(e.target.value)}
            required
            rows={2}
            placeholder="Contoh: Biji kopi organik bersertifikat, rasa manis alami madu murni"
            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-150 resize-none font-sans"
          />
        </div>

        {/* Row 5: Strategi Pemasaran */}
        <div>
          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5 font-display flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-amber-500/80" /> Strategi Pemasaran Utama
          </label>
          <input
            type="text"
            id="input-marketing-strategy"
            value={marketingStrategy}
            onChange={(e) => setMarketingStrategy(e.target.value)}
            required
            placeholder="Contoh: Kampanye media sosial TikTok dan promo beli satu gratis satu"
            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-150"
          />
        </div>

        {/* Row 6: Lokasi Usaha */}
        <div>
          <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5 font-display flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-amber-500/80" /> Lokasi Usaha
          </label>
          <input
            type="text"
            id="input-location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            placeholder="Contoh: Jl. Dipati Ukur No. 24, Coblong, Bandung"
            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition duration-150"
          />
        </div>

        {/* Submit Button */}
        <button
          id="generate-plan-submit"
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-display font-semibold hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] disabled:opacity-50 py-3.5 px-4 rounded-xl cursor-pointer transition-all duration-200 mt-4 outline-none flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0 text-[14px]"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-neutral-950 border-t-transparent animate-spin rounded-full"></div>
              <span>Sedang Menyusun Strategi AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Business Plan</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
