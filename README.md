# Website ReezTech

Website showcase jasa 3D print ReezTech. HTML + CSS + JavaScript biasa, tanpa build, siap untuk GitHub Pages.

## 1. Isi dulu (cari tanda `[...]`)
- `js/main.js` → `EMAIL` (email tujuan semua tombol dan form pesanan). Tautan Tokopedia/Shopee ada di `index.html`.
- `index.html` → cari `[` untuk semua placeholder: kota di `<title>`, angka statistik, kontak footer, cerita "Tentang Kami", jawaban FAQ, spesifikasi mesin (atribut `data-d` pada titik oranye), JSON-LD `LocalBusiness`.
- Angka statistik: ganti `[angka]` dan tambahkan `data-count="120"` pada elemen `<b class="count">` agar beranimasi.
- `assets/data/gallery.json` → isi `material`, `ukuran`, `waktu` tiap karya.

## 2. Coba di komputer
```bash
python -m http.server 8000
```
Buka http://localhost:8000 (galeri memakai `fetch`, jadi tidak jalan bila `index.html` dibuka langsung dengan klik dua kali).

## 3. Menambah karya baru
1. Taruh foto di `assets/img/original/` (folder ini tidak ikut ke GitHub, lihat `.gitignore`), mis. `gelas-custom.jpg`.
2. Hapus latar:
   ```bash
   pip install "rembg[cpu]" pillow scipy
   python tools/remove_bg.py gelas-custom
   ```
   Hasilnya `assets/img/cutout/gelas-custom.webp`. Untuk foto yang latarnya ramai, tambahkan area potong di `CROPS` pada `tools/remove_bg.py`.
3. Buat versi ringan foto asli: simpan sebagai `assets/img/original-web/gelas-custom.webp` (maks 1600 px).
4. Tambahkan satu blok di `assets/data/gallery.json`.

Tips: foto dengan latar polos (meja kosong, cahaya merata) menghasilkan potongan paling rapi.

## 4. Deploy ke GitHub Pages
```bash
git init
git add .
git commit -m "Website showcase ReezTech"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```
Di GitHub: **Settings → Pages → Source: Deploy from a branch → Branch `main`, folder `/ (root)` → Save**. Situs tayang di `https://USERNAME.github.io/NAMA-REPO/`.

Domain sendiri: buat file `CNAME` berisi nama domain, lalu atur di Settings → Pages.

## Bahasa (EN / ID)
Bahasa default adalah Indonesia. Teks di `index.html` ditulis dalam bahasa Inggris, terjemahan Indonesia ada di `js/i18n-dict.js` (kamus EN → ID, dicocokkan per teks persis). Mengubah kalimat di `index.html` berarti kunci kamusnya ikut diubah supaya terjemahan ID tetap jalan. Teks dinamis (galeri, material, form) ada langsung di `js/main.js` dan `js/gallery.js` (`pick(en, id)`) serta `assets/data/gallery.json` (blok `en`). Pilihan bahasa pengunjung tersimpan di browser; `?lang=en` membuka versi Inggris.
