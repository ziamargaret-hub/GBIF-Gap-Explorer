# GBIF Gap Explorer

**GBIF Gap Explorer** adalah aplikasi full-stack interaktif berbasis web yang berfungsi untuk menganalisis kesenjangan data (*data gaps*) dan cakupan keanekaragaman hayati secara *real-time* langsung menggunakan data dari portal **GBIF (Global Biodiversity Information Facility)**.

Aplikasi ini dirancang untuk membantu para peneliti, konservasionis, mahasiswa, dan pembuat kebijakan dalam mendeteksi wilayah atau taksonomi tertentu yang memiliki kekurangan pencatatan biologis (sampling) serta mengunduh laporan analisis secara instan.

---

## 🌟 Fitur Utama

1. **Analisis Spasial & Temporal Real-time**
   * Mengambil data observasi spesies biologis langsung dari API publik GBIF berdasarkan titik koordinat geografis (Garis Lintang & Garis Bujur) dan radius jangkauan kustom (1 km hingga 50 km).

2. **Dukungan Multi-bahasa (Bilingual)**
   * Transisi instan antara **Bahasa Indonesia (ID)** dan **English (EN)** untuk mempermudah aksesibilitas global maupun lokal.

3. **Indikator Cakupan & Kualitas Data (Data Coverage)**
   * Menampilkan skor persentase kualitas data yang komprehensif, dibagi menjadi indikator **Diversitas Taksonomi** dan **Kepadatan Observasi**.
   * Klasifikasi otomatis cakupan wilayah menjadi: *Cakupan Tinggi* (Aman/Representasi Kuat), *Cakupan Sedang* (Representasi Parsial), dan *Cakupan Rendah* (Kesenjangan Kritis).

4. **Visualisasi Distribusi Taksonomi Interaktif**
   * Menyediakan lima (5) mode tampilan grafik interaktif:
     * **Bar Chart**: Progres bar proporsi rekor spesies.
     * **Donut Chart**: Diagram lingkaran dengan animasi hover dan legenda detail.
     * **Treemap**: Visualisasi partisi biner bento-style yang menunjukkan area relatif kontribusi kelas biologis.
     * **Bento Grid**: Kartu metrik modular yang bersih untuk setiap kelas biologis.
     * **Stat Proporsi**: Ranking taksonomi lengkap berbasis persentase.

5. **Identifikasi Kesenjangan Data (Taxonomic Gaps)**
   * Mendeteksi kelompok taksonomi mayor (seperti *Insecta, Aves, Mammalia, Amphibia, Reptilia, Fungi, Plantae*) yang memiliki kurang dari 5 rekor observasi di dalam radius pencarian untuk menandai area yang membutuhkan survei lapangan.

6. **Rekomendasi Aksi Lapangan (Field Action Recommendations)**
   * Memberikan saran langkah taktis ilmiah (seperti penggunaan *camera traps*, metode *acoustic monitoring*, pengumpulan *eDNA*, atau pembuatan plot botani) yang disesuaikan dengan profil kesenjangan data spesifik lokasi terpilih.

7. **Ekspor & Laporan Keputusan**
   * **Unduh Laporan PDF Resmi (A4)**: Dokumen laporan formal lengkap dengan metadata survei, penilaian kualitas, tabel distribusi taksonomi lengkap, daftar celah data, serta saran taktis penelitian lapangan.
   * **Unduh Datasheet CSV**: Lembar sebar data mentah distribusi taksonomi untuk diintegrasikan dengan aplikasi pemetaan spasial seperti ArcGIS atau QGIS.

8. **Ekspedisi Instan (Preset Lokasi)**
   * Akses cepat sekali-klik ke empat ekosistem keanekaragaman hayati dunia:
     * *Taman Nasional Komodo*, Indonesia (Terestrial & Marine)
     * *Kawasan Raja Ampat*, Indonesia (Terumbu Karang Megadiverse)
     * *Hutan Hujan Amazon*, Ekuador (Cagar Biosfer Yasuni)
     * *Taman Nasional Serengeti*, Tanzania (Surganya Megafauna Afrika)

---

## 🛠️ Teknologi & Pustaka

Aplikasi ini menggunakan tumpukan teknologi modern berkinerja tinggi:

* **Frontend**:
  * **React 18** (TypeScript) dengan **Vite** untuk build yang cepat.
  * **Tailwind CSS** untuk penataan gaya visual modern, bersih, dan responsif.
  * **Motion (framer-motion)** untuk transisi halaman dan animasi mikro-interaksi.
  * **Lucide React** untuk koleksi ikon SVG berkualitas tinggi.
  * **jsPDF** untuk generator laporan PDF di sisi klien secara instan.
  * **Leaflet / React-Leaflet** untuk peta interaktif (OpenStreetMap).

* **Backend**:
  * **Express** (Node.js) sebagai server proxy pengolah data dari API GBIF eksternal secara aman sebelum dipetakan ke dasbor pengguna.

---

## 🚀 Memulai & Instalasi Lokasi

### Prasyarat
Pastikan Anda sudah menginstal **Node.js** (versi 18+) di komputer Anda.

### Langkah-langkah
1. Kloning repositori ini atau ekstrak arsip zip aplikasi.
2. Jalankan perintah instalasi dependensi:
   ```bash
   npm install
   ```
3. Jalankan aplikasi dalam mode pengembangan (*development mode*):
   ```bash
   npm run dev
   ```
4. Buka browser Anda dan akses halaman dasbor di [http://localhost:3000](http://localhost:3000).

### Perintah Build
Untuk mengompilasi aplikasi ke versi produksi:
```bash
npm run build
```
Dan untuk menjalankannya:
```bash
npm run start
```

---

## 📄 Lisensi & Kredit Data

* **Sumber Data**: Data biologis ditarik secara dinamis dari [GBIF API](https://www.gbif.org/developer/summary).
* **Lisensi**: Konten ini dirancang untuk tujuan edukasi, riset biodiversitas, dan pendukung keputusan konservasi berkelanjutan.
