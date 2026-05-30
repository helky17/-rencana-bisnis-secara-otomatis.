import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Layers, 
  MapPin, 
  Target, 
  Landmark, 
  HelpCircle, 
  FileText, 
  Database, 
  Code, 
  Trash2, 
  Edit3, 
  Printer, 
  Copy, 
  Check, 
  ChevronRight, 
  Plus, 
  Search, 
  ArrowLeft, 
  Save, 
  BookOpen, 
  Info,
  Building,
  DollarSign
} from "lucide-react";
import { BusinessPlan, ActiveTab } from "./types";
import PlanForm from "./components/PlanForm";
import LaravelExporter from "./components/LaravelExporter";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("generator");
  const [plans, setPlans] = useState<BusinessPlan[]>([]);
  
  // Generator states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<Partial<BusinessPlan> | null>(null);
  const [generatorActiveSubTab, setGeneratorActiveSubTab] = useState<string>("exec");
  
  // Database & Admin states
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [editingPlan, setEditingPlan] = useState<BusinessPlan | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Load registered business plans on load
  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch("/api/plans");
      if (response.ok) {
        const data = await response.json();
        setPlans(data);
      }
    } catch (err) {
      console.error("Gagal memuat daftar rencana bisnis:", err);
    }
  };

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Handler for generating of a Business Plan with Gemini API
  const handleGeneratePlan = async (formData: {
    businessName: string;
    productType: string;
    targetMarket: string;
    usp: string;
    initialCapital: number;
    marketingStrategy: string;
    location: string;
  }) => {
    setIsGenerating(true);
    setGeneratedPlan(null);
    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal menghubungi modul kecerdasan buatan Gemini.");
      }

      const generated = await response.json();
      setGeneratedPlan({
        ...formData,
        ...generated,
      });
      setGeneratorActiveSubTab("exec");
      showNotification("success", "Rencana Bisnis berhasil dihasilkan secara otomatis oleh AI!");
    } catch (err: any) {
      showNotification("error", err.message || "Gagal mendatangkan asisten AI.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Save generated plan to Database
  const handleSaveToDatabase = async () => {
    if (!generatedPlan) return;
    try {
      const response = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(generatedPlan),
      });

      if (response.ok) {
        const saved = await response.json();
        setPlans([saved, ...plans]);
        setGeneratedPlan(null);
        showNotification("success", "Rencana Bisnis berhasil didaftarkan ke Database MySQL!");
        setActiveTab("admin");
        setSelectedPlanId(saved.id);
      } else {
        throw new Error("Gagal menyimpan rencana bisnis.");
      }
    } catch (err: any) {
      showNotification("error", err.message || "Gagal menyimpan.");
    }
  };

  // Update existing Plan
  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    try {
      const response = await fetch(`/api/plans/${editingPlan.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingPlan),
      });

      if (response.ok) {
        const updated = await response.json();
        setPlans(plans.map(p => p.id === updated.id ? updated : p));
        setEditingPlan(null);
        showNotification("success", "Rencana Bisnis berhasil diperbarui!");
      } else {
        throw new Error("Gagal memperbarui database.");
      }
    } catch (err: any) {
      showNotification("error", err.message || "Gagal memperbarui.");
    }
  };

  // Delete Plan
  const handleDeletePlan = async (id: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus rencana bisnis "${name}" dari database?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/plans/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setPlans(plans.filter(p => p.id !== id));
        if (selectedPlanId === id) {
          setSelectedPlanId(null);
        }
        showNotification("success", `Rencana Bisnis "${name}" telah berhasil dihapus.`);
      } else {
        throw new Error("Gagal menghapus.");
      }
    } catch (err: any) {
      showNotification("error", err.message || "Gagal menghapus data.");
    }
  };

  // Clipboard copy helper
  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  // Trigger browser print window (styled with clean print stylesheet dynamically formatted)
  const handlePrint = (plan: Partial<BusinessPlan>) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const modalFmt = plan.initialCapital ? Number(plan.initialCapital).toLocaleString("id-ID") : "0";

    printWindow.document.write(`
      <html>
        <head>
          <title>BUSINESS PLAN - ${plan.businessName}</title>
          <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
          <style>
            body {
              font-family: 'Inter', sans-serif;
              color: #1a1a1a;
              line-height: 1.6;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              border-bottom: 3px double #C5A059;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .title {
              font-family: 'Cinzel', serif;
              font-size: 28px;
              color: #9c7b39;
              margin: 0 0 5px 0;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .subtitle {
              font-size: 14px;
              color: #555;
              text-transform: uppercase;
              letter-spacing: 2px;
              margin: 0;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 15px;
              background-color: #f9f9f9;
              border: 1px solid #eaeaea;
              padding: 20px;
              margin-bottom: 35px;
              border-radius: 6px;
              font-size: 13px;
            }
            .meta-item strong {
              color: #9c7b39;
              display: block;
              text-transform: uppercase;
              font-size: 10px;
              letter-spacing: 1px;
              margin-bottom: 3px;
            }
            h3 {
              color: #1a1a1a;
              border-bottom: 1px solid #C5A059;
              padding-bottom: 6px;
              margin-top: 30px;
              font-size: 16px;
              text-transform: uppercase;
              letter-spacing: 1.2px;
            }
            p {
              font-size: 13.5px;
              margin: 8px 0 15px 0;
              text-align: justify;
              white-space: pre-line;
            }
            .footer {
              margin-top: 50px;
              border-top: 1px solid #eaeaea;
              text-align: center;
              font-size: 11px;
              color: #777;
              padding-top: 15px;
            }
            @media print {
              body { padding: 0; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">${plan.businessName}</h1>
            <p class="subtitle">RENCANA BISNIS STRATEGIS</p>
          </div>
          
          <div class="meta-grid">
            <div class="meta-item">
              <strong>Nama Usaha</strong>
              ${plan.businessName}
            </div>
            <div class="meta-item">
              <strong>Jenis Produk</strong>
              ${plan.productType}
            </div>
            <div class="meta-item">
              <strong>Modal Awal</strong>
              Rp ${modalFmt}
            </div>
            <div class="meta-item">
              <strong>Lokasi Bisnis</strong>
              ${plan.location}
            </div>
            <div class="meta-item" style="grid-column: span 2;">
              <strong>Keunggulan Kompetitif (USP)</strong>
              ${plan.usp}
            </div>
          </div>

          <h3>I. Ringkasan Eksekutif</h3>
          <p>${plan.executiveSummary}</p>

          <h3>II. Deskripsi Usaha</h3>
          <p>${plan.businessDescription}</p>

          <h3>III. Analisis Pasar</h3>
          <p>${plan.marketAnalysis}</p>

          <h3>IV. Rencana & Strategi Pemasaran</h3>
          <p>${plan.marketingPlan}</p>

          <h3>V. Rencana Operasional</h3>
          <p>${plan.operationalPlan}</p>

          <h3>VI. Rencana Keuangan & Penggunaan Dana</h3>
          <p>${plan.fundingUsage}</p>

          <h3>VII. Kesimpulan Kelayakan</h3>
          <p>${plan.conclusion}</p>

          <div class="footer">
            Dokumen ini di-generate secara otomatis menggunakan asisten pintar PlanPro Laravel Engine.<br>
            Dicetak pada tanggal: ${new Date().toLocaleDateString("id-ID")}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  // Filter plans based on search
  const filteredPlans = plans.filter(p => 
    p.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.productType.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activePlan = plans.find(p => p.id === selectedPlanId);

  return (
    <div className="flex h-screen w-full bg-[#0F0F0F] text-gray-200 font-sans overflow-hidden">
      
      {/* Side Navigation panel with gold accent layout */}
      <aside className="w-64 bg-[#161616] border-r border-[#C5A059]/20 flex flex-col justify-between shrink-0">
        
        <div className="flex flex-col flex-1">
          {/* Logo & title brand info */}
          <div className="p-6 md:p-8 flex items-center gap-3 border-b border-white/5 bg-black/20">
            <div className="w-10 h-10 bg-[#C5A059] rounded flex items-center justify-center shadow-[0_0_15px_rgba(197,160,89,0.3)] shrink-0">
              <Sparkles className="w-5.5 h-5.5 text-black" />
            </div>
            <div>
              <h1 className="text-md font-bold tracking-tight text-white leading-tight">
                PLAN<span className="text-[#C5A059]">PRO</span>
              </h1>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest">AI Business Architect</p>
            </div>
          </div>

          {/* Nav list options */}
          <nav className="flex-1 px-3 py-6 space-y-2">
            <button
              id="nav-to-generator"
              onClick={() => {
                setActiveTab("generator");
                setSelectedPlanId(null);
                setEditingPlan(null);
              }}
              className={`w-full p-3 flex items-center gap-3 cursor-pointer rounded-lg transition-all duration-150 text-left ${
                activeTab === "generator"
                  ? "bg-[#C5A059]/10 border-l-2 border-[#C5A059] text-[#C5A059]"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Sparkles className={`w-4 h-4 ${activeTab === "generator" ? "" : "opacity-60"}`} />
              <span className="text-xs font-semibold">Generator Rencana</span>
            </button>

            <button
              id="nav-to-admin"
              onClick={() => {
                setActiveTab("admin");
                setEditingPlan(null);
                if (plans.length > 0 && !selectedPlanId) {
                  setSelectedPlanId(plans[0].id);
                }
              }}
              className={`w-full p-3 flex items-center gap-3 cursor-pointer rounded-lg transition-all duration-150 text-left ${
                activeTab === "admin"
                  ? "bg-[#C5A059]/10 border-l-2 border-[#C5A059] text-[#C5A059]"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Database className={`w-4 h-4 ${activeTab === "admin" ? "" : "opacity-60"}`} />
              <div className="flex-1 flex justify-between items-center">
                <span className="text-xs font-semibold">Tabel Database</span>
                <span className="bg-neutral-800 text-[10px] px-2 py-0.5 rounded-full font-mono text-gray-400">
                  {plans.length}
                </span>
              </div>
            </button>

            <button
              id="nav-to-laravel"
              onClick={() => {
                setActiveTab("laravel");
                setSelectedPlanId(null);
                setEditingPlan(null);
              }}
              className={`w-full p-3 flex items-center gap-3 cursor-pointer rounded-lg transition-all duration-150 text-left ${
                activeTab === "laravel"
                  ? "bg-[#C5A059]/10 border-l-2 border-[#C5A059] text-[#C5A059]"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Code className={`w-4 h-4 ${activeTab === "laravel" ? "" : "opacity-60"}`} />
              <span className="text-xs font-semibold">Ekspor Backend Laravel</span>
            </button>
          </nav>
        </div>

        {/* Floating active user section */}
        <div className="p-4 border-t border-white/5 bg-black/40">
          <div className="p-3 bg-[#111112] rounded-xl border border-[#C5A059]/10 text-center">
            <p className="text-[10px] text-gray-500 mb-1">Masuk Sebagai</p>
            <p className="text-xs font-bold text-[#C5A059]">Budi Santoso (Admin)</p>
            <p className="text-[8px] text-neutral-600 font-mono mt-0.5">Developer Environment</p>
          </div>
        </div>
      </aside>

      {/* Main Container Content */}
      <main className="flex-1 flex flex-col h-full bg-[#121212] overflow-hidden relative">
        
        {/* Floating notifications */}
        {notification && (
          <div className={`absolute top-4 right-6 z-50 p-4 rounded-xl border shadow-xl flex items-center gap-3 text-sm animate-bounce ${
            notification.type === "success" 
              ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-300"
              : "bg-red-950/90 border-red-500/30 text-red-300"
          }`}>
            <Info className="w-4 h-4 shrink-0" />
            <span>{notification.message}</span>
            <button onClick={() => setNotification(null)} className="text-xs font-bold ml-2 opacity-60 hover:opacity-100">&times;</button>
          </div>
        )}

        {/* Global Toolbar Header */}
        <header className="h-16 border-b border-white/5 px-6 md:px-8 flex items-center justify-between bg-[#161616]/40 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 uppercase tracking-widest font-mono">PlanPro Engine</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-xs md:text-sm font-medium text-gray-300">
              {activeTab === "generator" && "Sistem Generator AI"}
              {activeTab === "admin" && "Basis Data Hasil Usaha"}
              {activeTab === "laravel" && "Unduh Source Code Framework Laravel"}
            </span>
          </div>
          
          <div className="flex gap-2">
            <span className="text-[11px] bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/20 px-3 py-1 rounded-full font-mono max-md:hidden">
              Pembangunan 2026
            </span>
          </div>
        </header>

        {/* Real Content Inner */}
        <div className="flex-1 p-6 overflow-hidden h-full">
          
          {/* GENERATOR VIEW */}
          {activeTab === "generator" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full overflow-hidden">
              
              {/* Left Column: Form to input variables */}
              <div className="lg:col-span-5 h-full overflow-y-auto pr-1">
                <PlanForm onSubmit={handleGeneratePlan} isLoading={isGenerating} />
              </div>

              {/* Right Column: AI Output preview block */}
              <div className="lg:col-span-7 bg-[#1A1A1A] rounded-2xl border border-white/5 flex flex-col shadow-2xl h-full overflow-hidden">
                {isGenerating && (
                  <div className="flex-1 flex flex-col justify-center items-center p-12 text-center bg-black/20">
                    <div className="relative w-16 h-16 mb-6">
                      <div className="absolute inset-0 rounded-full border-4 border-white/5"></div>
                      <div className="absolute inset-0 rounded-full border-4 border-t-[#C5A059] animate-spin"></div>
                    </div>
                    <h4 className="text-md font-bold text-white font-display">Asisten AI Sedang Merancang Rencana Bisnis...</h4>
                    <p className="text-xs text-gray-500 max-w-sm mt-1.5 leading-relaxed">
                      Layanan Gemini Pro menstimulasikan rincian eksekutif, deskripsi kelayakan pasar, analisis promosi taktis, dan estimasi modal awal.
                    </p>
                  </div>
                )}

                {!isGenerating && !generatedPlan && (
                  <div className="flex-1 flex flex-col justify-center items-center p-12 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-[#C5A059]/10 border border-[#C5A059]/20 flex items-center justify-center text-[#C5A059] mb-4">
                      <Sparkles className="w-6 h-6 animate-pulse" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-white">Pratinjau Hasil Rencana Bisnis</h3>
                    <p className="text-gray-500 text-xs max-w-sm mx-auto mt-1 leading-relaxed">
                      Gunakan formulir parameter sebelah kiri atau pilih salah satu templat pengujian instan untuk menuai rencana bisnis komprehensif.
                    </p>
                  </div>
                )}

                {!isGenerating && generatedPlan && (
                  <div className="flex-1 flex flex-col h-full overflow-hidden bg-neutral-900/40">
                    {/* Header of Generated Document with interactive action items */}
                    <div className="p-5 border-b border-white/5 bg-neutral-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                      <div>
                        <span className="text-[10px] text-[#C5A059] uppercase tracking-widest font-mono font-bold">Proposal Outline</span>
                        <h4 className="text-md font-bold text-white truncate max-w-[280px]">
                          {generatedPlan.businessName}
                        </h4>
                        <p className="text-[10px] text-zinc-400 mt-0.5 font-mono truncate">
                          {generatedPlan.productType} • Rp {Number(generatedPlan.initialCapital).toLocaleString('id-ID')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Copy button */}
                        <button
                          id="btn-copy-generated"
                          onClick={() => {
                            const fullText = `BUSINESS PLAN: ${generatedPlan.businessName}
                            
=== I. RINGKASAN EKSEKUTIF ===
${generatedPlan.executiveSummary}

=== II. DESKRIPSI USAHA ===
${generatedPlan.businessDescription}

=== III. ANALISIS PASAR ===
${generatedPlan.marketAnalysis}

=== IV. STRATEGI PEMASARAN ===
${generatedPlan.marketingPlan}

=== V. RENCANA OPERASIONAL ===
${generatedPlan.operationalPlan}

=== VI. RENCANA KEUANGAN & DANA ===
${generatedPlan.fundingUsage}

=== VII. KESIMPULAN ===
${generatedPlan.conclusion}`;
                            handleCopyText(fullText, "generated");
                          }}
                          className="p-2 border border-white/10 hover:border-[#C5A059] hover:text-[#C5A059] text-zinc-400 rounded-xl text-xs flex items-center gap-1.5 transition duration-150 tooltip cursor-pointer"
                        >
                          {copiedStates["generated"] ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-450 font-semibold">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>

                        {/* Print */}
                        <button
                          id="btn-print-generated"
                          onClick={() => handlePrint(generatedPlan)}
                          className="p-2 border border-white/10 hover:border-[#C5A059] hover:text-[#C5A059] text-zinc-400 rounded-xl text-xs flex items-center gap-1.5 transition duration-150 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Cetak A4</span>
                        </button>

                        {/* Save to db */}
                        <button
                          id="btn-save-generated"
                          onClick={handleSaveToDatabase}
                          className="bg-gradient-to-r from-[#C5A059] to-[#9c7b39] text-black font-display font-bold py-2 px-3.5 rounded-xl text-xs flex items-center gap-1 hover:brightness-110 shadow-lg cursor-pointer"
                        >
                          <Database className="w-3.5 h-3.5" />
                          <span>Simpan ke Database</span>
                        </button>
                      </div>
                    </div>

                    {/* Horizontal subtab navigation inspired by professional doc structure */}
                    <div className="flex border-b border-white/5 bg-black/40 text-[11px] overflow-x-auto whitespace-nowrap px-2 scrollbar-none font-display">
                      {[
                        { key: "exec", label: "Ringkasan" },
                        { key: "desc", label: "Detail Usaha" },
                        { key: "market", label: "Analisis Pasar" },
                        { key: "mark", label: "Pemasaran" },
                        { key: "oper", label: "Operasional" },
                        { key: "fund", label: "Rincian Dana" },
                        { key: "conclusion", label: "Kesimpulan" }
                      ].map((tab) => (
                        <button
                          key={tab.key}
                          id={`subtab-btn-${tab.key}`}
                          onClick={() => setGeneratorActiveSubTab(tab.key)}
                          className={`px-4 py-3 border-b-2 font-semibold transition-all duration-150 cursor-pointer ${
                            generatorActiveSubTab === tab.key
                              ? "border-[#C5A059] text-[#C5A059]"
                              : "border-transparent text-gray-400 hover:text-white"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {/* Active Content view block */}
                    <div className="flex-1 p-6 overflow-y-auto text-sm leading-relaxed text-gray-200">
                      {generatorActiveSubTab === "exec" && (
                        <div className="space-y-4">
                          <h5 className="text-[11px] font-bold uppercase text-[#C5A059] tracking-widest font-display flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]"></span>
                            Bagian I: Ringkasan Eksekutif (Executive Summary)
                          </h5>
                          <blockquote className="border-l-2 border-[#C5A059]/40 pl-4 py-1 text-gray-300 italic text-[13px]">
                            "Dokumen ini merangkum gagasan komersial pokok yang didesain secara spesifik untuk memikat investor atau perbankan."
                          </blockquote>
                          <p className="whitespace-pre-line text-xs font-sans text-neutral-300 leading-6 select-text">
                            {generatedPlan.executiveSummary}
                          </p>
                        </div>
                      )}

                      {generatorActiveSubTab === "desc" && (
                        <div className="space-y-4">
                          <h5 className="text-[11px] font-bold uppercase text-[#C5A059] tracking-widest font-display flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]"></span>
                            Bagian II: Deskripsi & Visi Usaha
                          </h5>
                          <div className="grid grid-cols-2 gap-4 bg-neutral-950/40 p-4 rounded-xl border border-white/5 text-xs font-mono text-gray-400 mb-2">
                            <div><strong>Keunggulan USP:</strong> {generatedPlan.usp}</div>
                            <div><strong>Lokasi Usaha:</strong> {generatedPlan.location}</div>
                          </div>
                          <p className="whitespace-pre-line text-xs font-sans text-neutral-300 leading-6 select-text">
                            {generatedPlan.businessDescription}
                          </p>
                        </div>
                      )}

                      {generatorActiveSubTab === "market" && (
                        <div className="space-y-4">
                          <h5 className="text-[11px] font-bold uppercase text-[#C5A059] tracking-widest font-display flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]"></span>
                            Bagian III: Analisis Pasar & Segmen Pelanggan
                          </h5>
                          <div className="bg-neutral-950/40 p-4 rounded-xl border border-white/5 text-xs font-mono text-gray-400 mb-2">
                            <strong>Target Pasar:</strong> {generatedPlan.targetMarket}
                          </div>
                          <p className="whitespace-pre-line text-xs font-sans text-neutral-300 leading-6 select-text">
                            {generatedPlan.marketAnalysis}
                          </p>
                        </div>
                      )}

                      {generatorActiveSubTab === "mark" && (
                        <div className="space-y-4">
                          <h5 className="text-[11px] font-bold uppercase text-[#C5A059] tracking-widest font-display flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]"></span>
                            Bagian IV: Rencana & Strategi Pemasaran
                          </h5>
                          <div className="bg-neutral-950/40 p-4 rounded-xl border border-white/5 text-xs font-mono text-gray-400 mb-2">
                            <strong>Strategi Utama:</strong> {generatedPlan.marketingStrategy}
                          </div>
                          <p className="whitespace-pre-line text-xs font-sans text-neutral-300 leading-6 select-text">
                            {generatedPlan.marketingPlan}
                          </p>
                        </div>
                      )}

                      {generatorActiveSubTab === "oper" && (
                        <div className="space-y-4">
                          <h5 className="text-[11px] font-bold uppercase text-[#C5A059] tracking-widest font-display flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]"></span>
                            Bagian V: Manajemen & Rencana Operasional
                          </h5>
                          <p className="whitespace-pre-line text-xs font-sans text-neutral-300 leading-6 select-text">
                            {generatedPlan.operationalPlan}
                          </p>
                        </div>
                      )}

                      {generatorActiveSubTab === "fund" && (
                        <div className="space-y-4">
                          <h5 className="text-[11px] font-bold uppercase text-[#C5A059] tracking-widest font-display flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]"></span>
                            Bagian VI: Kebutuhan Dana & Rincian Modal Awal
                          </h5>
                          <div className="bg-neutral-950/50 border border-[#C5A059]/20 p-4.5 rounded-xl flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-[#C5A059]/10 text-[#C5A059] flex items-center justify-center">
                                <DollarSign className="w-5 h-5" />
                              </div>
                              <div>
                                <span className="text-[10px] text-gray-400 block uppercase">Alokasi Modal Pokok</span>
                                <span className="text-md font-bold font-mono text-white">
                                  Rp {Number(generatedPlan.initialCapital).toLocaleString('id-ID')}
                                </span>
                              </div>
                            </div>
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full font-mono">
                              100% Dialokasikan
                            </span>
                          </div>
                          <p className="whitespace-pre-line text-xs font-sans text-neutral-300 leading-6 select-text">
                            {generatedPlan.fundingUsage}
                          </p>
                        </div>
                      )}

                      {generatorActiveSubTab === "conclusion" && (
                        <div className="space-y-4">
                          <h5 className="text-[11px] font-bold uppercase text-[#C5A059] tracking-widest font-display flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]"></span>
                            Bagian VII: Kesimpulan & Kelayakan Bisnis
                          </h5>
                          <p className="whitespace-pre-line text-xs font-sans text-neutral-300 leading-6 select-text">
                            {generatedPlan.conclusion}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Bottom disclaimer bar */}
                    <div className="px-6 py-3 border-t border-white/5 bg-neutral-950/40 text-[10px] text-gray-500 flex items-center justify-between font-mono shrink-0">
                      <span>PLANPRO GENERATOR ENGINE v1.2</span>
                      <span>Ditenagai Google Gemini AI-Flash 3.5</span>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ADMIN DATABASE VIEW WITH FULL CRUD INTERACTIVE FLOW */}
          {activeTab === "admin" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full overflow-hidden">
              
              {/* Left Column: List of Saved plans in DB */}
              <div className="lg:col-span-5 flex flex-col h-full bg-[#161616] rounded-2xl border border-white/5 overflow-hidden">
                <div className="p-5 border-b border-white/5 bg-black/20 shrink-0">
                  <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider mb-2">
                    Basis Data Dokumen PlanPro
                  </h3>
                  <div className="relative">
                    <input
                      type="text"
                      id="search-database"
                      placeholder="Cari nama usaha, jenis produk..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-[#C5A059] transition duration-150"
                    />
                    <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-neutral-600" />
                  </div>
                </div>

                {/* Scroller Area */}
                <div className="flex-1 p-3 overflow-y-auto space-y-2.5 bg-neutral-900/10">
                  {filteredPlans.length === 0 ? (
                    <div className="py-12 text-center text-zinc-500 text-xs">
                      Tidak ada rencana bisnis yang tersimpan di basis data Anda.
                    </div>
                  ) : (
                    filteredPlans.map((p) => {
                      const isSelected = p.id === selectedPlanId;
                      return (
                        <div
                          key={p.id}
                          id={`plan-item-card-${p.id}`}
                          onClick={() => {
                            setSelectedPlanId(p.id);
                            setEditingPlan(null);
                          }}
                          className={`p-4 rounded-xl border cursor-pointer transition-all duration-150 flex items-start gap-3.5 ${
                            isSelected
                              ? "bg-neutral-950 border-[#C5A059]/60 shadow-lg shadow-[#C5A059]/5"
                              : "bg-neutral-900/45 border-white/5 hover:border-white/15"
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected ? "bg-[#C5A059] text-black" : "bg-neutral-950 text-gray-400"
                          }`}>
                            <Building className="w-4 h-4" />
                          </div>
                          
                          <div className="flex-1 overflow-hidden">
                            <div className="flex justify-between items-start gap-1">
                              <h4 className="font-bold text-xs text-white truncate">{p.businessName}</h4>
                              <span className="text-[9px] text-[#C5A059] font-mono shrink-0">
                                Rp {p.initialCapital.toLocaleString("id-ID")}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-500 font-mono truncate mt-0.5">{p.productType}</p>
                            <p className="text-[9px] text-charcoal bg-amber-400/15 text-amber-300 font-mono inline-block px-1.5 py-0.5 rounded mt-1.5">
                              {p.location}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Column: Detailed Reader Tab, Edit form, or Empty placeholder state */}
              <div className="lg:col-span-7 bg-[#1A1A1A] rounded-2xl border border-white/5 flex flex-col shadow-2xl h-full overflow-hidden relative">
                
                {/* Editing view form is displayed over detail pane */}
                {editingPlan ? (
                  <form onSubmit={handleUpdatePlan} className="flex-1 flex flex-col h-full overflow-hidden">
                    <div className="p-5 border-b border-white/5 bg-neutral-950 flex items-center justify-between shrink-0">
                      <div>
                        <span className="text-[10px] text-amber-500 font-mono font-bold uppercase">Mode Edit Database</span>
                        <h4 className="text-sm font-bold text-white">Sesuaikan Isi Dokumen</h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          id="btn-cancel-edit"
                          type="button"
                          onClick={() => setEditingPlan(null)}
                          className="px-3.5 py-2 bg-neutral-900 border border-neutral-800 hover:border-white/20 text-neutral-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer transition duration-150"
                        >
                          Batal
                        </button>
                        <button
                          id="btn-save-edited"
                          type="submit"
                          className="bg-[#C5A059] hover:bg-[#B38E46] text-black font-display font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-lg cursor-pointer transition duration-150"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Simpan Perubahan</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto space-y-4 text-xs font-semibold text-gray-400 font-sans">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">Nama Usaha</label>
                          <input
                            type="text"
                            value={editingPlan.businessName}
                            onChange={(e) => setEditingPlan({ ...editingPlan, businessName: e.target.value })}
                            required
                            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">Jenis Produk</label>
                          <input
                            type="text"
                            value={editingPlan.productType}
                            onChange={(e) => setEditingPlan({ ...editingPlan, productType: e.target.value })}
                            required
                            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">Modal Awal (Rp)</label>
                          <input
                            type="number"
                            value={editingPlan.initialCapital}
                            onChange={(e) => setEditingPlan({ ...editingPlan, initialCapital: Number(e.target.value) })}
                            required
                            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-xs text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">Lokasi Usaha</label>
                          <input
                            type="text"
                            value={editingPlan.location}
                            onChange={(e) => setEditingPlan({ ...editingPlan, location: e.target.value })}
                            required
                            className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg px-3.5 py-2.5 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">I. Ringkasan Eksekutif</label>
                        <textarea
                          rows={4}
                          value={editingPlan.executiveSummary}
                          onChange={(e) => setEditingPlan({ ...editingPlan, executiveSummary: e.target.value })}
                          required
                          className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg p-3 text-xs text-white font-sans leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">II. Deskripsi Usaha</label>
                        <textarea
                          rows={4}
                          value={editingPlan.businessDescription}
                          onChange={(e) => setEditingPlan({ ...editingPlan, businessDescription: e.target.value })}
                          required
                          className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg p-3 text-xs text-white font-sans leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">III. Analisis Pasar</label>
                        <textarea
                          rows={4}
                          value={editingPlan.marketAnalysis}
                          onChange={(e) => setEditingPlan({ ...editingPlan, marketAnalysis: e.target.value })}
                          required
                          className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg p-3 text-xs text-white font-sans leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">IV. Strategi Pemasaran</label>
                        <textarea
                          rows={4}
                          value={editingPlan.marketingPlan}
                          onChange={(e) => setEditingPlan({ ...editingPlan, marketingPlan: e.target.value })}
                          required
                          className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg p-3 text-xs text-white font-sans leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">V. Rencana Operasional</label>
                        <textarea
                          rows={4}
                          value={editingPlan.operationalPlan}
                          onChange={(e) => setEditingPlan({ ...editingPlan, operationalPlan: e.target.value })}
                          required
                          className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg p-3 text-xs text-white font-sans leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">VI. Kebutuhan Dana & Keuangan</label>
                        <textarea
                          rows={4}
                          value={editingPlan.fundingUsage}
                          onChange={(e) => setEditingPlan({ ...editingPlan, fundingUsage: e.target.value })}
                          required
                          className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg p-3 text-xs text-white font-sans leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block mb-1 font-mono uppercase tracking-wider text-[9px]">VII. Kesimpulan Kelayakan</label>
                        <textarea
                          rows={4}
                          value={editingPlan.conclusion}
                          onChange={(e) => setEditingPlan({ ...editingPlan, conclusion: e.target.value })}
                          required
                          className="w-full bg-neutral-950/60 border border-neutral-800 rounded-lg p-3 text-xs text-white font-sans leading-relaxed"
                        />
                      </div>
                    </div>
                  </form>
                ) : activePlan ? (
                  // Detail Pane Active Rencana Bisnis
                  <div className="flex-1 flex flex-col h-full overflow-hidden">
                    <div className="p-5 border-b border-white/5 bg-neutral-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                      <div>
                        <span className="text-[10px] text-[#C5A059] uppercase tracking-widest font-mono font-bold">Detail Rencana Terdaftar</span>
                        <h4 className="text-md font-bold text-white max-w-[280px] truncate">{activePlan.businessName}</h4>
                        <p className="text-[10px] text-zinc-400 mt-0.5 font-mono truncate">
                          {activePlan.productType} • Rp {activePlan.initialCapital.toLocaleString("id-ID")}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Copy entire document */}
                        <button
                          id="btn-active-copy"
                          onClick={() => {
                            const fullText = `=== BUSINESS PLAN: ${activePlan.businessName} ===
                            
1. EXECUTIVE SUMMARY
${activePlan.executiveSummary}

2. BUSINESS DESCRIPTION
${activePlan.businessDescription}

3. MARKET ANALYSIS
${activePlan.marketAnalysis}

4. MARKETING PLAN
${activePlan.marketingPlan}

5. OPERATIONAL PLAN
${activePlan.operationalPlan}

6. FUNDING USAGE
${activePlan.fundingUsage}

7. CONCLUSION
${activePlan.conclusion}

Diproduksi sistem PlanPro Laravel Engine.`;
                            handleCopyText(fullText, activePlan.id);
                          }}
                          className="p-2 border border-white/10 hover:border-[#C5A059] hover:text-[#C5A059] text-zinc-400 rounded-xl text-xs flex items-center gap-1.5 transition duration-150 cursor-pointer"
                        >
                          {copiedStates[activePlan.id] ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400 font-semibold">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>

                        {/* Print out Document */}
                        <button
                          id="btn-active-print"
                          onClick={() => handlePrint(activePlan)}
                          className="p-2 border border-white/10 hover:border-[#C5A059] hover:text-[#C5A059] text-zinc-400 rounded-xl text-xs flex items-center gap-1.5 transition duration-150 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Cetak</span>
                        </button>

                        {/* Edit layout page */}
                        <button
                          id="btn-active-edit"
                          onClick={() => setEditingPlan(activePlan)}
                          className="p-2 bg-neutral-900 hover:bg-neutral-850 hover:text-white text-zinc-400 border border-neutral-800 rounded-xl text-xs flex items-center gap-1.5 transition duration-150 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-amber-500" />
                          <span>Edit</span>
                        </button>

                        {/* Delete layout page */}
                        <button
                          id="btn-active-delete"
                          onClick={() => handleDeletePlan(activePlan.id, activePlan.businessName)}
                          className="p-2 bg-red-950/30 hover:bg-red-950/60 border border-red-900/30 text-rose-400 rounded-xl text-xs flex items-center gap-1.5 transition duration-150 cursor-pointer animate-pulse"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>

                    {/* Detailed continuous vertical layout formatted neatly for readability */}
                    <div className="flex-1 p-8 overflow-y-auto space-y-10 text-justify leading-relaxed bg-white text-[#1a1a1a] select-text">
                      <header className="mb-6 border-b-2 border-black pb-4 text-left">
                        <h2 className="text-2xl font-black uppercase italic leading-none text-[#1a1a1a]">
                          {activePlan.businessName}
                        </h2>
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] mt-1 block">
                          STRATEGIC BUSINESS FRAMEWORK v1.0
                        </span>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 p-4 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600 font-sans">
                          <div>
                            <span className="block text-[8px] font-bold text-gray-400 uppercase">Jenis Usaha</span>
                            {activePlan.productType}
                          </div>
                          <div>
                            <span className="block text-[8px] font-bold text-gray-400 uppercase">Modal Awal</span>
                            Rp {activePlan.initialCapital.toLocaleString("id-ID")}
                          </div>
                          <div>
                            <span className="block text-[8px] font-bold text-gray-400 uppercase">Arah Lokasi</span>
                            {activePlan.location}
                          </div>
                          <div>
                            <span className="block text-[8px] font-bold text-gray-400 uppercase">Tgl Terbit</span>
                            {new Date(activePlan.createdAt).toLocaleDateString("id-ID")}
                          </div>
                        </div>
                      </header>

                      {/* Section 1: Executive Summary */}
                      <div className="bg-gray-50 p-4 border-l-4 border-[#C5A059] text-left">
                        <h4 className="text-[11px] font-bold uppercase mb-1 tracking-wider text-black">I. Executive Summary</h4>
                        <p className="text-gray-700 text-xs font-sans mt-1 leading-relaxed whitespace-pre-line">
                          {activePlan.executiveSummary}
                        </p>
                      </div>

                      {/* Section 2: Business Description */}
                      <div className="space-y-2 text-left">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-black border-b border-gray-200 pb-1">II. Deskripsi Usaha</h4>
                        <p className="text-gray-700 text-xs font-sans leading-relaxed whitespace-pre-line">
                          {activePlan.businessDescription}
                        </p>
                      </div>

                      {/* Section 3: Market Analysis */}
                      <div className="space-y-2 text-left">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-black border-b border-gray-200 pb-1">III. Analisis Target Pasar</h4>
                        <p className="text-gray-700 text-xs font-sans leading-relaxed whitespace-pre-line">
                          {activePlan.marketAnalysis}
                        </p>
                      </div>

                      {/* Section 4: Marketing Plan */}
                      <div className="space-y-2 text-left">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-black border-b border-gray-200 pb-1">IV. Rencana & Strategi Pemasaran</h4>
                        <p className="text-gray-700 text-xs font-sans leading-relaxed whitespace-pre-line">
                          {activePlan.marketingPlan}
                        </p>
                      </div>

                      {/* Section 5: Operational Plan */}
                      <div className="space-y-2 text-left">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-black border-b border-gray-200 pb-1">V. Rencana Operasional & Produksi</h4>
                        <p className="text-gray-700 text-xs font-sans leading-relaxed whitespace-pre-line">
                          {activePlan.operationalPlan}
                        </p>
                      </div>

                      {/* Section 6: Funding Usage */}
                      <div className="space-y-2 text-left">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-black border-b border-gray-200 pb-1">VI. Distribusi Pengalokasian Penggunaan Dana</h4>
                        <p className="text-gray-700 text-xs font-sans leading-relaxed whitespace-pre-line">
                          {activePlan.fundingUsage}
                        </p>
                      </div>

                      {/* Section 7: Conclusion */}
                      <div className="space-y-2 text-left pb-6">
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-black border-b border-gray-200 pb-1">VII. Kesimpulan Akhir</h4>
                        <p className="text-gray-700 text-xs font-sans leading-relaxed whitespace-pre-line">
                          {activePlan.conclusion}
                        </p>
                      </div>

                      <footer className="pt-4 border-t border-gray-200 text-left mt-10">
                        <span className="text-[10px] text-gray-400 uppercase italic">
                          Generated by PlanPro Laravel Engine on {new Date(activePlan.createdAt).toLocaleDateString("id-ID")}
                        </span>
                      </footer>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-center items-center text-center p-12">
                    <Database className="w-10 h-10 text-neutral-600 mb-3" />
                    <h4 className="text-sm font-bold text-white">Tidak ada rencana yang dipilih</h4>
                    <span className="text-xs text-gray-500 mt-1 max-w-xs leading-relaxed">
                      Klik salah satu list rencana bisnis di sebelah kiri untuk melihat kajian strategis penuh atau menyunting datanya.
                    </span>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* LARAVEL EXPORTER VIEW */}
          {activeTab === "laravel" && (
            <div className="h-full overflow-y-auto">
              <LaravelExporter />
            </div>
          )}

        </div>

      </main>
    </div>
  );
}
