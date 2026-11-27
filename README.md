# Photobooth Digital — Mahkota Biz Fun Run 2026

Aplikasi web ringkas untuk telefon iPhone, Android dan komputer Windows. Tiada log masuk diperlukan oleh tetamu. Aplikasi menggunakan HTML, CSS dan JavaScript biasa — tiada proses build.

## Kandungan folder

- `index.html`, `styles.css`, `app.js` — aplikasi photobooth.
- `config.js` — tempat memasukkan pautan Google Apps Script.
- `sw.js`, `manifest.webmanifest` — sokongan PWA dan penggunaan luar talian.
- `assets/` — empat bingkai PNG, ikon dan gambar kamera demo.
- `Code.gs` — skrip Google Apps Script untuk simpan JPEG ke Google Drive.

## Pratonton bingkai

Buka `preview_bingkai.png`. Empat pilihan disediakan:
- Ungu — Potret
- Ungu — Landskap
- Biru — Potret
- Biru — Landskap

**Nota bingkai:** Corak petak-petak asal telah dipotong menggunakan pemilihan piksel kelabu/putih di ruang foto. Bahagian pelari, bangunan, logo, tajuk dan reben dikekalkan. Periksa hasil pratonton sebelum acara; jika ada cebisan corak yang tertinggal atau bahagian hiasan yang terpotong, bingkai boleh dilaras lagi.

## 1. Sediakan Google Drive (sekali sahaja)

1. Buka [Google Apps Script](https://script.google.com/).
2. Tekan **New project / Projek baharu**.
3. Padam contoh kod yang ada.
4. Buka fail `Code.gs` yang disediakan dalam folder ini. Salin semua kod dan tampal ke editor Apps Script.
5. Tekan ikon **Save / Simpan** dan beri nama projek, contohnya `Muat Naik Mahkota Biz Fun Run`.
6. Tekan **Deploy → New deployment**.
7. Pilih jenis **Web app**.
8. Pada **Execute as**, pilih **Me**.
9. Pada **Who has access**, pilih **Anyone**.
10. Tekan **Deploy**. Google mungkin meminta kebenaran. Pilih akaun Google anda dan benarkan akses Drive.
11. Salin URL web app yang berakhir dengan `/exec`.

Skrip ini hanya menerima fail JPEG, memeriksa tandatangan fail JPEG, dan menyimpan ke folder Drive yang ID-nya telah ditetapkan dalam skrip.

**Penting tentang akses:** Tetapan `Anyone` bermaksud sesiapa yang mempunyai pautan web app boleh menghantar JPEG ke folder tersebut. Jangan siarkan pautan `/exec` secara terbuka. Jika mahu mengehadkan penggunaan, kita boleh tambah kod rahsia atau pengesahan kemudian.

## 2. Masukkan pautan Google Apps Script

1. Buka fail `config.js` menggunakan Notepad.
2. Cari `PASTE_URL_APPS_SCRIPT_EXEC_DI_SINI`.
3. Gantikan teks itu dengan URL `/exec` yang anda salin. Kekalkan tanda petik.
4. Simpan fail.

Contoh:
```js
window.APP_CONFIG = {
  uploadUrl: "https://script.google.com/macros/s/ABC123/exec",
  eventName: "MAHKOTA BIZ FUN RUN 2026"
};
```

Jika pautan belum dimasukkan, aplikasi masih boleh mengambil gambar dan menyimpannya pada peranti, tetapi tidak boleh menghantar ke Drive.

## 3. Terbitkan aplikasi secara percuma di GitHub Pages

1. Daftar atau log masuk di [GitHub](https://github.com/).
2. Tekan **New repository**. Namakan repository `mahkota-photobooth`.
3. Pilih **Public**, kemudian tekan **Create repository**.
4. Muat naik semua fail dan folder dalam projek ini ke repository. Pastikan `index.html` berada di bahagian paling atas repository, bukan di dalam satu folder tambahan.
5. Buka **Settings → Pages**.
6. Di bahagian **Build and deployment**, pilih **Deploy from a branch**.
7. Pilih branch `main` dan folder `/ (root)`, kemudian tekan **Save**.
8. Tunggu beberapa minit. GitHub akan memaparkan pautan laman web anda.

Pautan biasanya kelihatan seperti:
`https://NAMA-GITHUB-ANDA.github.io/mahkota-photobooth/`

Buka pautan itu menggunakan HTTPS. Kamera dan pemasangan PWA memerlukan laman web yang selamat (HTTPS).

## 4. Cara tetamu guna

### Android
1. Buka pautan aplikasi menggunakan Chrome.
2. Benarkan akses kamera.
3. Pilih warna dan bingkai.
4. Tekan **Buka kamera**, ambil gambar atau pilih **Galeri**.
5. Tekan **Muat turun** untuk menyimpan gambar.
6. Untuk memasang aplikasi, tekan **Pasang aplikasi** jika butang itu muncul, atau pilih menu Chrome → **Install app**.

### iPhone
1. Buka pautan menggunakan Safari.
2. Benarkan akses kamera.
3. Pilih warna dan bingkai, kemudian ambil gambar.
4. Tekan **Simpan ke Foto**.
5. Dalam menu Kongsi, pilih **Save Image / Simpan Imej**.
6. Untuk letak ikon aplikasi pada skrin utama: tekan **Kongsi → Add to Home Screen → Add**.

### Windows
1. Buka pautan menggunakan Chrome atau Edge.
2. Benarkan akses kamera jika komputer mempunyai kamera.
3. Tekan **Pasang aplikasi** jika pilihan itu muncul.

## 5. Penggunaan luar talian

Selepas laman web dibuka sekali ketika ada internet, fail aplikasi dan bingkai disimpan dalam cache. Selepas itu, halaman boleh dibuka semula tanpa internet pada peranti yang sama.

Gambar yang diambil disimpan sementara dalam storan laman web pada peranti. Apabila internet kembali, aplikasi akan cuba menghantar gambar yang belum dihantar ke Google Drive.

- **Sedang menyimpan** — proses penghantaran sedang berjalan.
- **Dihantar ke Google Drive** — permintaan muat naik telah dihantar.
- **Menunggu internet** — gambar masih disimpan pada peranti dan akan dicuba semula apabila talian kembali.

Nota teknikal: pelayar menyekat bacaan jawapan silang-domain Google Apps Script untuk permintaan tanpa CORS. Oleh itu aplikasi menggunakan penghantaran `no-cors`; ia boleh mengesahkan permintaan telah dihantar oleh pelayar, tetapi tidak boleh membaca pengesahan akhir Drive. Semak folder Drive untuk mengesahkan fail benar-benar muncul.

## 6. Ujian

Buka aplikasi dengan `?demo=1` untuk menggunakan gambar kamera contoh tanpa kamera sebenar:
`https://NAMA-GITHUB-ANDA.github.io/mahkota-photobooth/?demo=1`

Mod demo membolehkan anda menguji skrin utama, pratonton kamera, countdown, hasil dan butang simpan. Untuk ujian kamera sebenar, buka pautan tanpa `?demo=1` dan benarkan kamera.

Folder `screenshots/` mengandungi enam mockup paparan (reka bentuk contoh) untuk telefon dan desktop. Ini ialah mockup visual, bukan tangkapan skrin daripada pelayar sebenar. Folder `sample-photos/` mengandungi empat hasil gambar ujian.

## Status ujian pembangunan

- Semakan sintaks JavaScript: lulus (`node --check app.js`).
- Empat fail bingkai PNG: dijana dan disemak bahawa kawasan tengah mempunyai piksel alpha 0 (lutsinar).
- Empat gambar contoh: dijana untuk semua gabungan warna dan orientasi.
- Ujian automatik dalam pelayar sebenar tidak dapat dijalankan dalam persekitaran penyediaan ini kerana pelayar Chromium disekat oleh sistem. Oleh itu, mockup dalam `screenshots/` bukan bukti ujian kamera sebenar. Jalankan mod demo dan ujian telefon mengikut langkah di atas sebelum acara.

## Perkara yang perlu diuji sebelum hari acara

- Uji kamera hadapan dan belakang pada model telefon yang akan digunakan.
- Uji muat naik menggunakan akaun Google yang memiliki folder Drive.
- Uji pautan `/exec` selepas deployment. Jika kod Apps Script diubah, buat deployment versi baharu.
- Uji semula pada iPhone Safari dan Android Chrome.
- Pastikan peranti mempunyai ruang storan yang mencukupi.
- Gunakan Wi-Fi acara yang stabil jika ramai tetamu akan menghantar gambar serentak.

## Had yang perlu diketahui

- Aplikasi tidak boleh menjamin muat naik automatik jika pengguna menutup tab/pelayar sebelum sambungan kembali. Buka semula aplikasi apabila internet pulih; ia akan mencuba semula barisan muat naik.
- Butang kamera hanya berfungsi pada HTTPS dan selepas pengguna memberi kebenaran.
- iPhone mungkin memaparkan pilihan perkongsian berbeza mengikut versi iOS.
- Fail dalam folder Drive dikumpulkan di bawah akaun pemilik Apps Script.
