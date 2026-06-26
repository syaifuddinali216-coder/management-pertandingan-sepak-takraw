# 🏆 Sepak Takraw Tournament Manager

Aplikasi manajemen turnamen sepak takraw berbasis web dengan sistem Grup + Knockout dan laporan PDF otomatis.

## Fitur
- ✅ Dashboard info turnamen
- ✅ Manajemen tim peserta (tambah, edit, hapus)
- ✅ Fase Grup: pembagian grup otomatis, input skor, klasemen real-time
- ✅ Fase Knockout: bracket otomatis, propagasi pemenang
- ✅ Generate Laporan PDF lengkap (klasemen, hasil, juara)

## Cara Deploy ke Vercel via GitHub

### Langkah 1: Upload ke GitHub
1. Buat repo baru di github.com (mis. `sepak-takraw-manager`)
2. Di terminal lokal:
```bash
git init
git add .
git commit -m "Initial commit - Sepak Takraw Manager"
git remote add origin https://github.com/USERNAME/sepak-takraw-manager.git
git push -u origin main
```

### Langkah 2: Deploy ke Vercel
1. Buka [vercel.com](https://vercel.com) dan login
2. Klik **"Add New Project"**
3. Import repo GitHub yang baru dibuat
4. Vercel otomatis detect Vite — klik **Deploy**
5. Selesai! Website kamu live dalam ~1 menit 🚀

### Langkah 3: Custom Domain (Opsional)
Di Vercel > Project Settings > Domains, tambahkan domain kamu.

## Development Lokal
```bash
npm install
npm run dev
```

Buka http://localhost:5173

## Teknologi
- React 18 + Vite
- jsPDF + jspdf-autotable (PDF generation)
- CSS Variables (no external UI framework)
