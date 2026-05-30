import { useState } from "react";
import { Copy, Check, FileCode, Server, Database, Route as RouteIcon, Layout, Settings } from "lucide-react";
import { laravelFiles } from "../data/laravelSource";

export default function LaravelExporter() {
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const file = laravelFiles[selectedFileIndex];

  const handleCopy = () => {
    navigator.clipboard.writeText(file.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getIcon = (name: string) => {
    if (name.toLowerCase().includes("migration")) return <Database className="w-4 h-4 text-amber-400" />;
    if (name.toLowerCase().includes("model")) return <Settings className="w-4 h-4 text-teal-400" />;
    if (name.toLowerCase().includes("controller")) return <Server className="w-4 h-4 text-sky-400" />;
    if (name.toLowerCase().includes("route")) return <RouteIcon className="w-4 h-4 text-rose-400" />;
    return <Layout className="w-4 h-4 text-emerald-400" />;
  };

  return (
    <div id="laravel-exporter" className="bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-neutral-950 to-neutral-950 px-6 py-6 border-b border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-red-500/10 text-red-400 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-red-500/20 font-mono">
              PHP Laravel Framework 10/11
            </span>
          </div>
          <h2 className="text-xl font-bold text-white font-display">Ekspor Kode Sumber Laravel Plan MVC</h2>
          <p className="text-xs text-neutral-400 max-w-xl mt-1">
            Struktur source code fungsional, migration tabel, model Eloquent database MySQL, controller asisten AI, dan Blade Template siap pakai.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></div>
          <span className="text-xs text-neutral-400 font-mono">Laravel MVC Architecture</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Sidebar file selector */}
        <div className="lg:col-span-4 border-r border-neutral-850 bg-neutral-900/10 p-4 space-y-2">
          <span className="block text-[10px] font-semibold text-neutral-500 uppercase tracking-wider px-3 mb-2">
            File Struktur Aplikasi
          </span>
          <div className="space-y-1">
            {laravelFiles.map((f, idx) => (
              <button
                key={f.name}
                id={`laravel-file-btn-${idx}`}
                onClick={() => setSelectedFileIndex(idx)}
                className={`w-full text-left flex items-center gap-3 px-3 py-3 rounded-xl text-xs font-medium border transition-all duration-150 ${
                  idx === selectedFileIndex
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                    : "text-neutral-400 border-transparent hover:bg-neutral-900 hover:text-neutral-200"
                }`}
              >
                {getIcon(f.name)}
                <div className="truncate">
                  <p className="font-semibold leading-none text-[13px]">{f.name}</p>
                  <p className="text-[10px] text-neutral-500 truncate mt-1 font-mono">{f.path.split("/").pop()}</p>
                </div>
              </button>
            ))}
          </div>
          
          <div className="mt-8 p-3.5 bg-neutral-900/40 border border-neutral-800/60 rounded-xl">
            <h4 className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest mb-1.5">💡 Panduan Cepat</h4>
            <p className="text-[10px] text-neutral-400 leading-relaxed">
              Anda tinggal mendaftarkan <code className="text-red-400 font-mono">GEMINI_API_KEY</code> di file <code className="text-neutral-200 font-mono">.env</code> Laravel Anda, lakukan migrasi tabel MySQL, dan program siap beroperasi secara lokal!
            </p>
          </div>
        </div>

        {/* Code view and metadata panel */}
        <div className="lg:col-span-8 bg-black/60 flex flex-col min-h-[500px]">
          {/* File location description under navigation bar */}
          <div className="px-5 py-3.5 bg-neutral-900/20 border-b border-neutral-850 flex items-center justify-between text-xs overflow-x-auto whitespace-nowrap">
            <div className="flex items-center gap-2.5 font-mono text-neutral-300">
              <FileCode className="w-3.5 h-3.5 text-neutral-500" />
              <span className="text-neutral-500">Path:</span>
              <span className="text-amber-400 select-all font-semibold">{file.path}</span>
            </div>
            
            <button
              id="copy-laravel-code-btn"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-amber-500/10 hover:text-amber-400 border border-neutral-800 hover:border-amber-500/30 text-neutral-300 rounded-lg text-xs font-medium transition duration-200"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Kode</span>
                </>
              )}
            </button>
          </div>

          {/* Description bar */}
          <div className="px-5 py-3 bg-neutral-950/80 border-b border-neutral-850 text-xs text-neutral-400 leading-relaxed italic">
            <strong>Keterangan:</strong> {file.description}
          </div>

          {/* Pre code editor container */}
          <div className="flex-grow p-4 overflow-y-auto max-h-[550px] font-mono text-xs text-zinc-300 leading-relaxed select-all">
            <pre className="whitespace-pre overflow-x-auto text-[11px] font-normal font-mono bg-zinc-950 p-4 rounded-xl border border-neutral-900 text-amber-50/90 select-text">
              {file.code}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
