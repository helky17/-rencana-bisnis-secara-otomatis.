export interface LaravelFile {
  name: string;
  path: string;
  description: string;
  code: string;
}

export const laravelFiles: LaravelFile[] = [
  {
    name: "Database Migration",
    path: "database/migrations/xxxx_xx_xx_create_business_plans_table.php",
    description: "Memigrasi skema tabel rencana bisnis (business_plans) ke MySQL database.",
    code: `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

class CreateBusinessPlansTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('business_plans', function (Blueprint $blueprint) {
            $blueprint->id();
            
            // Kolom Input Form Usaha
            $blueprint->string('business_name');
            $blueprint->string('product_type');
            $blueprint->string('target_market');
            $blueprint->string('usp'); // Unique Selling Proposition
            $blueprint->decimal('initial_capital', 15, 2);
            $blueprint->string('marketing_strategy');
            $blueprint->string('location');
            
            // Kolom Hasil Generasi AI (Format Teks Panjang)
            $blueprint->text('executive_summary')->nullable();
            $blueprint->text('business_description')->nullable();
            $blueprint->text('market_analysis')->nullable();
            $blueprint->text('marketing_plan')->nullable();
            $blueprint->text('operational_plan')->nullable();
            $blueprint->text('funding_usage')->nullable();
            $blueprint->text('conclusion')->nullable();
            
            $blueprint->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('business_plans');
    }
}`
  },
  {
    name: "Eloquent Model",
    path: "app/Models/BusinessPlan.php",
    description: "Model Eloquent Laravel untuk interaksi dengan tabel business_plans.",
    code: `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class BusinessPlan extends Model
{
    use HasFactory;

    /**
     * Tabel yang diasosiasikan dengan model ini.
     *
     * @var string
     */
    protected $table = 'business_plans';

    /**
     * Atribut yang dapat diisi secara massal (mass assignable).
     *
     * @var array
     */
    protected $fillable = [
        'business_name',
        'product_type',
        'target_market',
        'usp',
        'initial_capital',
        'marketing_strategy',
        'location',
        'executive_summary',
        'business_description',
        'market_analysis',
        'marketing_plan',
        'operational_plan',
        'funding_usage',
        'conclusion'
    ];

    /**
     * Casting tipe data kolom modal awal.
     *
     * @var array
     */
    protected $casts = [
        'initial_capital' => 'double',
    ];
}`
  },
  {
    name: "Business Controller",
    path: "app/Http/Controllers/BusinessPlanController.php",
    description: "Controller MVC lengkap untuk memfilter, generate via API, menyimpan, mengedit, detail, menghapus, serta fungsi cetak.",
    code: `<?php

namespace App\\Http\\Controllers;

use App\\Models\\BusinessPlan;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Http;

class BusinessPlanController extends Controller
{
    /**
     * Menampilkan halaman beranda Generator Form & Hasil Terakhir.
     */
    public function index()
    {
        return view('plans.index');
    }

    /**
     * Menampilkan halaman Admin untuk melihat list database rencana bisnis.
     */
    public function admin()
    {
        $plans = BusinessPlan::orderBy('created_at', 'desc')->get();
        return view('plans.admin', compact('plans'));
    }

    /**
     * Mengirim input form ke Gemini API secara dinamis lalu mengembalikan data JSON.
     * Fitur ini langsung berintegritas menghasilkan business plan secara otomatis!
     */
    public function generate(Request $request)
    {
        $request->validate([
            'business_name' => 'required|string|max:255',
            'product_type' => 'required|string|max:255',
            'target_market' => 'required|string',
            'usp' => 'required|string',
            'initial_capital' => 'required|numeric|min:1000',
            'marketing_strategy' => 'required|string',
            'location' => 'required|string|max:255',
        ]);

        $apiKey = env('GEMINI_API_KEY');
        if (!$apiKey) {
            return response()->json(['error' => 'API Key Gemini belum diset pada file .env Anda.'], 500);
        }

        $formattedCapital = number_format($request->initial_capital, 0, ',', '.');
        
        // Mempersiapkan deskripsi prompt terstruktur
        $prompt = "Anda adalah seorang konsultan bisnis profesional senior dan ahli strategi bisnis ventura.
Buatlah rencana bisnis (Business Plan) yang sangat komprehensif, logis, realistis, dan detail dalam Bahasa Indonesia untuk bisnis berikut ini:
- Nama Usaha: {$request->business_name}
- Jenis Produk/Jasa: {$request->product_type}
- Target Pasar: {$request->target_market}
- Keunggulan Produk (USP): {$request->usp}
- Modal Awal: Rp {$formattedCapital}
- Strategi Pemasaran Utama: {$request->marketing_strategy}
- Lokasi Usaha: {$request->location}

Berikan output berupa struktur JSON dengan properti: executiveSummary, businessDescription, marketAnalysis, marketingPlan, operationalPlan, fundingUsage, conclusion.";

        try {
            // Melakukan request ke Google GenAi API (V1 Endpoint / Gemini 3.5 Flash)
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
            ])->post("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={$apiKey}", [
                'contents' => [
                    'parts' => [
                        ['text' => $prompt]
                    ]
                ],
                'generationConfig' => [
                    'responseMimeType' => 'application/json',
                    'responseSchema' => [
                        'type' => 'OBJECT',
                        'properties' => [
                            'executiveSummary' => ['type' => 'STRING'],
                            'businessDescription' => ['type' => 'STRING'],
                            'marketAnalysis' => ['type' => 'STRING'],
                            'marketingPlan' => ['type' => 'STRING'],
                            'operationalPlan' => ['type' => 'STRING'],
                            'fundingUsage' => ['type' => 'STRING'],
                            'conclusion' => ['type' => 'STRING'],
                        ],
                        'required' => [
                            'executiveSummary', 'businessDescription', 'marketAnalysis',
                            'marketingPlan', 'operationalPlan', 'fundingUsage', 'conclusion'
                        ]
                    ]
                ]
            ]);

            if ($response->failed()) {
                return response()->json(['error' => 'Gagal terhubung dengan server Gemini AI. Silakan periksa kunci API Anda.'], 500);
            }

            $result = $response->json();
            $textResult = $result['candidates'][0]['content']['parts'][0]['text'] ?? null;

            if (!$textResult) {
                return response()->json(['error' => 'AI tidak mengembalikan teks hasil rencana bisnis.'], 500);
            }

            return response()->json(json_decode($textResult, true));

        } catch (\\Exception $e) {
            return response()->json(['error' => 'Kesalahan Teknis: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Menyimpan hasil rencana bisnis ke database MySQL.
     */
    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'business_name' => 'required|string|max:255',
            'product_type' => 'required|string|max:255',
            'target_market' => 'required|string',
            'usp' => 'required|string',
            'initial_capital' => 'required|numeric',
            'marketing_strategy' => 'required|string',
            'location' => 'required|string',
            
            // Isian Rencana Bisnis (Generated)
            'executive_summary' => 'required|string',
            'business_description' => 'required|string',
            'market_analysis' => 'required|string',
            'marketing_plan' => 'required|string',
            'operational_plan' => 'required|string',
            'funding_usage' => 'required|string',
            'conclusion' => 'required|string',
        ]);

        $plan = BusinessPlan::create($validatedData);

        return redirect()->route('plans.admin')->with('success', 'Rencana Bisnis berhasil disimpan ke Database.');
    }

    /**
     * Menampilkan detail rencana bisnis tunggal lengkap dengan fitur salin & cetak.
     */
    public function show($id)
    {
        $plan = BusinessPlan::findOrFail($id);
        return view('plans.show', compact('plan'));
    }

    /**
     * Menampilkan form edit untuk data rencana bisnis yang berada di database.
     */
    public function edit($id)
    {
        $plan = BusinessPlan::findOrFail($id);
        return view('plans.edit', compact('plan'));
    }

    /**
     * Mengupdate data rencana bisnis di database MySQL.
     */
    public function update(Request $request, $id)
    {
        $plan = BusinessPlan::findOrFail($id);

        $validatedData = $request->validate([
            'business_name' => 'required|string|max:255',
            'product_type' => 'required|string|max:255',
            'target_market' => 'required|string',
            'usp' => 'required|string',
            'initial_capital' => 'required|numeric',
            'marketing_strategy' => 'required|string',
            'location' => 'required|string',
            
            'executive_summary' => 'required|string',
            'business_description' => 'required|string',
            'market_analysis' => 'required|string',
            'marketing_plan' => 'required|string',
            'operational_plan' => 'required|string',
            'funding_usage' => 'required|string',
            'conclusion' => 'required|string',
        ]);

        $plan->update($validatedData);

        return redirect()->route('plans.show', $plan->id)->with('success', 'Rencana Bisnis berhasil diperbarui.');
    }

    /**
     * Menghapus rencana bisnis tertentu dari database.
     */
    public function destroy($id)
    {
        $plan = BusinessPlan::findOrFail($id);
        $plan->delete();

        return redirect()->route('plans.admin')->with('success', 'Rencana Bisnis berhasil dihapus.');
    }

    /**
     * Tampilan cetak khusus (A4 Clean PDF Style) bebas dari navigasi web.
     */
    public function print($id)
    {
        $plan = BusinessPlan::findOrFail($id);
        return view('plans.print', compact('plan'));
    }
}`
  },
  {
    name: "Web Routes",
    path: "routes/web.php",
    description: "Definisi seluruh rute web aplikasi Business Plan Generator berbasis MVC.",
    code: `<?php

use App\\Http\\Controllers\\BusinessPlanController;
use Illuminate\\Support\\Facades\\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

Route::get('/', [BusinessPlanController::class, 'index'])->name('plans.index');
Route::post('/plans/generate', [BusinessPlanController::class, 'generate'])->name('plans.generate');

// Halaman Admin Terpisah & Manajemen Rencana Bisnis (CRUD)
Route::get('/admin', [BusinessPlanController::class, 'admin'])->name('plans.admin');
Route::post('/plans/save', [BusinessPlanController::class, 'store'])->name('plans.store');
Route::get('/plans/{id}', [BusinessPlanController::class, 'show'])->name('plans.show');
Route::get('/plans/{id}/edit', [BusinessPlanController::class, 'edit'])->name('plans.edit');
Route::put('/plans/{id}/update', [BusinessPlanController::class, 'update'])->name('plans.update');
Route::delete('/plans/{id}/delete', [BusinessPlanController::class, 'destroy'])->name('plans.destroy');
Route::get('/plans/{id}/print', [BusinessPlanController::class, 'print'])->name('plans.print');`
  },
  {
    name: "Base Layout Blade",
    path: "resources/views/layouts/app.blade.php",
    description: "Desain master layout bernuansa Emas (#C5A059), Hitam (#0F0F10), Putih & Abu-abu dengan Tailwind CSS dan Google Fonts.",
    code: `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Business Plan Generator - Elegan & Otomatis')</title>
    
    <!-- Google Fonts & Tailwind CSS CDN -->
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        gold: {
                            light: '#E6C681',
                            DEFAULT: '#C5A059',
                            dark: '#A6823F',
                        },
                        onyx: '#0F0F10',
                        charcoal: '#1A1A1E',
                    },
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        display: ['Space Grotesk', 'sans-serif'],
                    }
                }
            }
        }
    </script>
    <style>
        body {
            background-color: #080808;
            color: #E2E8F0;
        }
    </style>
    @yield('styles')
</head>
<body class="font-sans antialiased min-h-screen flex flex-col">

    <!-- Header Navigation -->
    <header class="border-b border-white/10 bg-onyx/85 backdrop-blur sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <div class="h-10 w-10 bg-gradient-to-br from-gold to-gold-dark rounded-xl flex items-center justify-center font-bold text-black shadow-[0_0_15px_rgba(197,160,89,0.3)]">
                    BP
                </div>
                <div>
                    <h1 class="font-display font-bold text-lg text-white leading-none">RencanaBisnis</h1>
                    <span class="text-[10px] text-gold uppercase tracking-widest font-semibold font-display">AI Generator</span>
                </div>
            </div>
            
            <nav class="flex items-center gap-6">
                <a href="{{ route('plans.index') }}" class="text-sm font-medium transition hover:text-gold {{ request()->routeIs('plans.index') ? 'text-gold' : 'text-zinc-400' }}">
                    Dashboard AI
                </a>
                <a href="{{ route('plans.admin') }}" class="text-sm font-medium transition hover:text-gold {{ request()->routeIs('plans.admin') ? 'text-gold' : 'text-zinc-400' }}">
                    Panel Admin
                </a>
            </nav>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        @if(session('success'))
            <div class="mb-6 p-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-xl flex items-center justify-between">
                <span>{{ session('success') }}</span>
                <button onclick="this.parentElement.remove()" class="text-emerald-300 hover:text-white">&times;</button>
            </div>
        @endif

        @yield('content')
    </main>

    <!-- Footer -->
    <footer class="border-t border-white/5 bg-onyx/40 py-6 text-center text-xs text-zinc-500">
        <div class="max-w-7xl mx-auto px-4">
            <p>&copy; {{ date('Y') }} RencanaBisnis AI. Didesain Elegan khusus untuk Mahasiswa & UMKM.</p>
        </div>
    </footer>

    @yield('scripts')
</body>
</html>`
  },
  {
    name: "Index Generator Blade",
    path: "resources/views/plans/index.blade.php",
    description: "Halaman interaktif utama untuk mahasiswa/UMKM mengisikan poin-poin usahanya dan men-generate secara instan.",
    code: `@extends('layouts.app')

@section('title', 'Generator Rencana Bisnis Otomatis')

@section('content')
<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
    
    <!-- Formulir Poin Rencana Bisnis (Formulir Sebelah Kiri) -->
    <div class="lg:col-span-5 bg-charcoal/45 border border-white/5 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div class="absolute top-0 right-0 h-40 w-40 bg-gold/5 blur-3xl rounded-full"></div>
        
        <h2 class="font-display font-bold text-xl text-white mb-2">Buat Rencana Bisnis Baru</h2>
        <p class="text-zinc-400 text-xs mb-6">Isikan rincian berikut secara padat dan akurat untuk memandu asisten AI menyusun detail rencana bisnis kustom Anda.</p>

        <form id="generatorForm" class="space-y-4">
            @csrf
            <div>
                <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Nama Usaha / Proyek</label>
                <input type="text" name="business_name" required placeholder="Contoh: Kopi Sinar Harmoni" 
                    class="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold placeholder-zinc-600 transition">
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Jenis Produk / Bidang</label>
                    <input type="text" name="product_type" required placeholder="Contoh: Kuliner Minuman" 
                        class="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold placeholder-zinc-600 transition">
                </div>
                <div>
                    <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Modal Awal (Rp)</label>
                    <input type="number" name="initial_capital" required placeholder="Contoh: 15000000" 
                        class="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold placeholder-zinc-600 transition">
                </div>
            </div>

            <div>
                <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Target Pasar Utama</label>
                <input type="text" name="target_market" required placeholder="Contoh: Mahasiswa & pekerja kantoran milenial" 
                    class="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold placeholder-zinc-600 transition">
            </div>

            <div>
                <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Keunggulan & USP Produk</label>
                <textarea name="usp" required rows="2" placeholder="Contoh: Biji kopi organik bersertifikat, rasa manis alami madu tanpa pemanis buatan" 
                    class="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold placeholder-zinc-600 transition resize-none"></textarea>
            </div>

            <div>
                <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Strategi Pemasaran</label>
                <input type="text" name="marketing_strategy" required placeholder="Contoh: Kampanye TikTok, promo bundel Jumat Berkah" 
                    class="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold placeholder-zinc-600 transition">
            </div>

            <div>
                <label class="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Lokasi Usaha</label>
                <input type="text" name="location" required placeholder="Contoh: Dekat Area Kampus Universitas Pajajaran Jatinangor" 
                    class="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold placeholder-zinc-600 transition">
            </div>

            <button type="submit" id="btnSubmit"
                class="w-full bg-gradient-to-r from-gold via-gold/90 to-gold-dark hover:scale-101 active:scale-99 text-black font-display font-semibold py-3.5 px-4 rounded-xl shadow-lg transition-all duration-200 mt-4 flex items-center justify-center gap-2 cursor-pointer">
                <span>Generate Business Plan</span>
            </button>
        </form>
    </div>

    <!-- Tampilan Visual AI Hasil Generasi (Sebelah Kanan) -->
    <div class="lg:col-span-7 space-y-6">
        <div id="welcomePlaceholder" class="p-12 text-center border-2 border-dashed border-white/5 bg-charcoal/10 rounded-2xl">
            <div class="mx-auto w-12 h-12 rounded-full border border-gold/20 flex items-center justify-center text-gold mb-4 text-xl">✨</div>
            <h3 class="font-display font-medium text-lg text-white mb-1">Rencana Anda Muncul di Sini</h3>
            <p class="text-zinc-500 text-sm max-w-sm mx-auto">Isi formulir dan tekan tombol generate. Sistem AI kami akan merancang rencana bisnis premium lengkap dengan analisis terstruktur.</p>
        </div>

        <div id="loader" class="hidden py-20 text-center">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-2 border-t-gold border-r-transparent border-b-gold border-l-transparent mb-4"></div>
            <h4 class="text-zinc-300 font-display font-medium">Asisten AI Sedang Merancang Rencana Bisnis...</h4>
            <p class="text-zinc-500 text-xs mt-1">Ini memerlukan waktu 5 - 15 detik untuk simulasi keuangan dasar dan analisis pasar.</p>
        </div>

        <!-- Tampilan Hasil yang Dihasilkan -->
        <div id="resultCard" class="hidden bg-charcoal/30 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
            <div class="p-6 border-b border-white/5 bg-onyx flex items-center justify-between">
                <div>
                    <h3 id="resTitle" class="font-display font-bold text-xl text-white">Nama Usaha</h3>
                    <p id="resMeta" class="text-zinc-500 text-xs">Lokasi Usaha</p>
                </div>
                <div class="flex items-center gap-3">
                    <button onclick="copyToClipboard()" class="p-2 border border-white/10 hover:border-gold hover:text-gold text-zinc-400 rounded-lg text-xs flex items-center gap-1.5 transition">
                        <span>Salin Hasil</span>
                    </button>
                    <form action="{{ route('plans.store') }}" method="POST" id="saveForm">
                        @csrf
                        <!-- Hidden inputs populated dynamically on successful AI call -->
                        <input type="hidden" name="business_name" id="saveName">
                        <input type="hidden" name="product_type" id="saveType">
                        <input type="hidden" name="target_market" id="saveMarket">
                        <input type="hidden" name="usp" id="saveUsp">
                        <input type="hidden" name="initial_capital" id="saveCapital">
                        <input type="hidden" name="marketing_strategy" id="saveStrategy">
                        <input type="hidden" name="location" id="saveLocation">
                        
                        <input type="hidden" name="executive_summary" id="saveExec">
                        <input type="hidden" name="business_description" id="saveDesc">
                        <input type="hidden" name="market_analysis" id="saveMarketAnalysis">
                        <input type="hidden" name="marketing_plan" id="saveMarkPlan">
                        <input type="hidden" name="operational_plan" id="saveOperPlan">
                        <input type="hidden" name="funding_usage" id="saveFund">
                        <input type="hidden" name="conclusion" id="saveConclusion">

                        <button type="submit" class="bg-gold px-4 py-2 hover:bg-gold-dark text-black rounded-lg text-xs font-semibold font-display shadow-md transition">
                            Simpan ke DB
                        </button>
                    </form>
                </div>
            </div>

            <!-- Tab Konten Hasil Rencana Bisnis -->
            <div class="flex border-b border-white/5 bg-black/20 text-xs overflow-x-auto whitespace-nowrap scrollbar-none">
                <button onclick="switchTab('exec')" class="px-5 py-3 border-b-2 border-gold text-gold font-medium" id="tab-exec">Ringkasan</button>
                <button onclick="switchTab('desc')" class="px-5 py-3 border-b-2 border-transparent text-zinc-400 hover:text-white" id="tab-desc">Rincian Usaha</button>
                <button onclick="switchTab('market')" class="px-5 py-3 border-b-2 border-transparent text-zinc-400 hover:text-white" id="tab-market">Analisis Pasar</button>
                <button onclick="switchTab('mark')" class="px-5 py-3 border-b-2 border-transparent text-zinc-400 hover:text-white" id="tab-mark">Pemasaran</button>
                <button onclick="switchTab('oper')" class="px-5 py-3 border-b-2 border-transparent text-zinc-400 hover:text-white" id="tab-oper">Rencana Operasional</button>
                <button onclick="switchTab('fund')" class="px-5 py-3 border-b-2 border-transparent text-zinc-400 hover:text-white" id="tab-fund">Kebutuhan Dana</button>
                <button onclick="switchTab('conc')" class="px-5 py-3 border-b-2 border-transparent text-zinc-400 hover:text-white" id="tab-conc">Kesimpulan</button>
            </div>

            <!-- Konten Panel Teks Utama -->
            <div class="p-6 text-sm text-zinc-300 leading-relaxed min-h-[250px] font-sans">
                <div id="content-exec" class="tab-panel"></div>
                <div id="content-desc" class="tab-panel hidden"></div>
                <div id="content-market" class="tab-panel hidden"></div>
                <div id="content-mark" class="tab-panel hidden"></div>
                <div id="content-oper" class="tab-panel hidden"></div>
                <div id="content-fund" class="tab-panel hidden"></div>
                <div id="content-conc" class="tab-panel hidden"></div>
            </div>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script>
    let currentData = null;
    let activeSection = 'exec';

    document.getElementById('generatorForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const welcome = document.getElementById('welcomePlaceholder');
        const loader = document.getElementById('loader');
        const result = document.getElementById('resultCard');
        const btn = document.getElementById('btnSubmit');

        welcome.classList.add('hidden');
        result.classList.add('hidden');
        loader.classList.remove('hidden');
        btn.disabled = true;

        const formData = new FormData(this);
        const requestData = {};
        formData.forEach((value, key) => requestData[key] = value);

        try {
            const response = await fetch("{{ route('plans.generate') }}", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": document.querySelector('meta[name="csrf-token"]').getAttribute('content')
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) throw new Error("Terjadi kesalahan pada respon AI server.");

            currentData = await response.json();
            
            // Populasikan UI Hasil Rencana Bisnis
            document.getElementById('resTitle').innerText = requestData.business_name;
            document.getElementById('resMeta').innerText = requestData.product_type + " • " + requestData.location;
            
            document.getElementById('content-exec').innerHTML = currentData.executiveSummary.replace(/\\n/g, '<br>');
            document.getElementById('content-desc').innerHTML = currentData.businessDescription.replace(/\\n/g, '<br>');
            document.getElementById('content-market').innerHTML = currentData.marketAnalysis.replace(/\\n/g, '<br>');
            document.getElementById('content-mark').innerHTML = currentData.marketingPlan.replace(/\\n/g, '<br>');
            document.getElementById('content-oper').innerHTML = currentData.operationalPlan.replace(/\\n/g, '<br>');
            document.getElementById('content-fund').innerHTML = currentData.fundingUsage.replace(/\\n/g, '<br>');
            document.getElementById('content-conc').innerHTML = currentData.conclusion.replace(/\\n/g, '<br>');

            // Populasikan Input Database Form Save
            document.getElementById('saveName').value = requestData.business_name;
            document.getElementById('saveType').value = requestData.product_type;
            document.getElementById('saveMarket').value = requestData.target_market;
            document.getElementById('saveUsp').value = requestData.usp;
            document.getElementById('saveCapital').value = requestData.initial_capital;
            document.getElementById('saveStrategy').value = requestData.marketing_strategy;
            document.getElementById('saveLocation').value = requestData.location;

            document.getElementById('saveExec').value = currentData.executiveSummary;
            document.getElementById('saveDesc').value = currentData.businessDescription;
            document.getElementById('saveMarketAnalysis').value = currentData.marketAnalysis;
            document.getElementById('saveMarkPlan').value = currentData.marketingPlan;
            document.getElementById('saveOperPlan').value = currentData.operationalPlan;
            document.getElementById('saveFund').value = currentData.fundingUsage;
            document.getElementById('saveConclusion').value = currentData.conclusion;

            loader.classList.add('hidden');
            result.classList.remove('hidden');
            switchTab('exec');
        } catch (error) {
            alert("Error: " + error.message);
            loader.classList.add('hidden');
            welcome.classList.remove('hidden');
        } finally {
            btn.disabled = false;
        }
    });

    function switchTab(section) {
        document.querySelectorAll('.tab-panel').forEach(el => el.classList.add('hidden'));
        document.getElementById('content-' + section).classList.remove('hidden');

        const tabs = ['exec', 'desc', 'market', 'mark', 'oper', 'fund', 'conc'];
        tabs.forEach(t => {
            const el = document.getElementById('tab-' + t);
            if (t === section) {
                el.className = "px-5 py-3 border-b-2 border-gold text-gold font-medium";
            } else {
                el.className = "px-5 py-3 border-b-2 border-transparent text-zinc-400 hover:text-white";
            }
        });
        activeSection = section;
    }

    function copyToClipboard() {
        if (!currentData) return;
        const textToCopy = \`=== BUSINESS PLAN: \\\${document.getElementById('resTitle').innerText} ===

1. Executive Summary
\\\${currentData.executiveSummary}

2. Business Description
\\\${currentData.businessDescription}

3. Market Analysis
\\\${currentData.marketAnalysis}

4. Marketing Plan
\\\${currentData.marketingPlan}

5. Operational Plan
\\\${currentData.operationalPlan}

6. Funding Usage
\\\${currentData.fundingUsage}

7. Conclusion
\\\${currentData.conclusion}\`;

        navigator.clipboard.writeText(textToCopy).then(() => {
            alert("Rencana bisnis berhasil disalin ke clipboard!");
        });
    }
</script>
@endsection`
  }
];
