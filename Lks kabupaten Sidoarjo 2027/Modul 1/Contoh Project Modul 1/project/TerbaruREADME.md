# Garden Snake

Game Snake satu halaman yang berjalan offline menggunakan HTML, CSS, JavaScript, dan endpoint PHP lokal. Seluruh aset runtime berada di dalam satu folder `assets`, sedangkan skor disimpan sebagai file JSON.

## Menjalankan

Masuk ke folder `Modul 1/sample/project`, kemudian jalankan server PHP lokal:

```bash
php -S localhost:8000
```

Lalu buka `http://localhost:8000`.

## Kontrol

- W/A/S/D atau tombol panah: bergerak
- Escape: jeda/lanjut
- D-pad atau swipe pada arena: kontrol layar sentuh

Jangan membuka `index.html` secara langsung dan jangan memakai server statis Python, karena browser tidak dapat menulis file proyek tanpa endpoint server.

Skor terbaik, pengaturan suara, dan leaderboard tersimpan di `storage/scores.json`. Data versi lama di LocalStorage akan dimigrasikan satu kali ke file JSON, kemudian key LocalStorage lama dihapus setelah migrasi berhasil.

## Struktur aset

```text
assets/
├── css/       # stylesheet lokal
├── font/      # catatan font; aplikasi memakai font sistem offline
├── icon/      # gambar arena, ular, makanan, dan tingkat kesulitan
└── sound/     # efek suara lokal
```

Tidak ada CDN, API, framework, paket npm, atau koneksi internet yang dibutuhkan.

## Struktur JavaScript

```text
js/
├── storage.js       # create, read, write, dan migrasi penyimpanan JSON
├── welcome.js       # state bersama, Welcome, dan Instruction
├── selectLevel.js   # pemilihan Easy, Medium, atau Hard
├── countdown.js     # reset ronde dan countdown 3 detik
└── gameplay.js      # gameplay, pause, game over, dan leaderboard
```

## Struktur penyimpanan

```text
storage/
├── api.php          # endpoint create, read, dan write dengan file lock
└── scores.json      # data best score, settings, dan history
```

Pastikan proses PHP mempunyai izin tulis ke folder `storage`.
