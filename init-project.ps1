# ========================================================
# BudgetMaster SaaS - Vite + React + Supabase Project Init
# ========================================================

Write-Host ""
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "   Initializing BudgetMaster SaaS Project (Windows)    " -ForegroundColor Cyan -NoNewline
Write-Host " 🚀"
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Verify Node.js Installation
Write-Host "[1/3] Verifying Node.js & NPM installation..." -ForegroundColor Blue

$nodeVersion = $null
$npmVersion = $null

try {
    $nodeVersion = node -v 2>$null
    $npmVersion = npm -v 2>$null
} catch {
    # Handled below
}

if ($null -eq $nodeVersion -or $null -eq $npmVersion) {
    Write-Host "❌ Error: Node.js and/or NPM was not found on your system." -ForegroundColor Red
    Write-Host "This project requires Node.js (version 18+ recommended) to run." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "💡 How to install Node.js:" -ForegroundColor Cyan
    Write-Host "Option A (Recommended for Windows): Run the following command in an Administrator Terminal:" -ForegroundColor White
    Write-Host "   winget install OpenJS.NodeJS" -ForegroundColor Green
    Write-Host ""
    Write-Host "Option B: Download the installer from the official website:" -ForegroundColor White
    Write-Host "   https://nodejs.org/" -ForegroundColor Green
    Write-Host ""
    Write-Host "Setelah instalasi selesai, buka terminal baru dan jalankan kembali skrip ini." -ForegroundColor Yellow
    Exit 1
} else {
    Write-Host "✅ Node.js detected: $nodeVersion" -ForegroundColor Green
    Write-Host "✅ NPM detected: v$npmVersion" -ForegroundColor Green
}

Write-Host ""

# Step 2: Install Project Dependencies
Write-Host "[2/3] Installing node packages from package.json..." -ForegroundColor Blue
Write-Host "Running: npm install" -ForegroundColor Gray
Write-Host "Mohon tunggu beberapa saat..." -ForegroundColor Gray

Start-Process cmd -ArgumentList "/c npm install" -NoNewWindow -Wait

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Error: 'npm install' failed to complete." -ForegroundColor Red
    Write-Host "Silakan coba jalankan 'npm install' secara manual." -ForegroundColor Yellow
    Exit 1
} else {
    Write-Host "✅ Dependencies successfully installed!" -ForegroundColor Green
}

Write-Host ""

# Step 3: Explanation & Instructions
Write-Host "[3/3] Project setup is complete!" -ForegroundColor Blue
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "🎉 Selamat! Struktur folder dan kode awal telah terpasang." -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Langkah selanjutnya untuk menjalankan aplikasi:" -ForegroundColor White
Write-Host ""
Write-Host "1. Konfigurasi Database Supabase:" -ForegroundColor Yellow
Write-Host "   - Buat proyek baru di https://supabase.com" -ForegroundColor Gray
Write-Host "   - Salin isi dari berkas 'supabase-schema.sql' ke SQL Editor di dasbor Supabase Anda dan jalankan." -ForegroundColor Gray
Write-Host "   - Dapatkan Project URL dan Anon Key dari settings API Supabase." -ForegroundColor Gray
Write-Host "   - Buka berkas '.env' di direktori root, ganti nilai placeholder dengan kredensial Anda." -ForegroundColor Gray
Write-Host ""
Write-Host "2. Jalankan Server Pengembangan:" -ForegroundColor Yellow
Write-Host "   Jalankan perintah berikut di terminal Anda:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Green
Write-Host ""
Write-Host "3. Akses Aplikasi:" -ForegroundColor Yellow
Write-Host "   Buka browser Anda dan akses http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "Untuk panduan arsitektur & integrasi detail, lihat walkthrough.md" -ForegroundColor Gray
Write-Host ""
