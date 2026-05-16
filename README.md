# 🏆 Karya Anak Emas – Yayasan Sayap Ibu Cabang 3 Yogyakarta

![Website Preview](https://via.placeholder.com/1200x630/0B1E3C/D4AF37?text=Karya+Anak+Emas)

## 📌 Tentang Project

**Karya Anak Emas** adalah website katalog produk premium untuk **Yayasan Sayap Ibu Cabang 3 Yogyakarta**. Website ini menampilkan produk-produk berkualitas tinggi seperti batik tulis dan lukisan yang dihasilkan oleh para artisan binaan yayasan.

### 🎯 Tujuan

- Menampilkan produk premium dengan desain high-end
- Meningkatkan kepercayaan publik terhadap brand sosial
- Memudahkan pemesanan melalui WhatsApp integration
- Menceritakan dampak sosial di balik setiap karya

---

## ✨ Fitur Unggulan

| Fitur | Deskripsi |
|-------|------------|
| 🎨 **Desain High-End** | Premium, elegan, glassmorphism ringan, banyak whitespace |
| 📱 **Fully Responsive** | Mobile-first, sempurna di semua device |
| 🧩 **Reusable Components** | Navbar & footer load dinamis dengan JavaScript |
| 📦 **Data dari JSON** | Produk batik, lukisan, dan galeri terpisah dari HTML |
| 🔍 **Filter Kategori** | Filter produk: Semua / Batik / Lukisan |
| 🖼️ **Galeri Aesthetic** | Grid ala Pinterest dengan lightbox |
| 💬 **WhatsApp Integration** | Auto message dengan nama/kode produk |
| 📄 **Read More Description** | Deskripsi panjang bisa dibaca full tanpa mengubah ukuran card |
| 🎲 **Auto Randomize** | Produk selalu tampil dalam urutan acak |
| 📊 **Pagination** | 9 produk per halaman, user-friendly |
| 🎬 **Video Modal** | Tampilkan video kegiatan dalam modal |
| ✨ **Scroll Reveal** | Animasi saat scroll (Intersection Observer) |
| 🍔 **Hamburger Menu** | Smooth animation untuk mobile |
| 💾 **Filter Persistent** | Filter yang dipilih tersimpan di localStorage |

---

## 🛠️ Teknologi yang Digunakan

- **HTML5** – Struktur semantik modern
- **CSS3** – Custom stylesheet, Flexbox, Grid, Animations
- **JavaScript (Vanilla)** – Tanpa framework, murni native
- **Font Awesome 6** – Icons premium
- **Google Fonts** – Inter & Poppins font keluarga
- **Lightbox2** – Gallery lightbox library

---

## 📁 Struktur Project
karya-anak-emas/
├── index.html # Halaman utama
├── pages/
│ ├── katalog.html # Halaman katalog produk
│ ├── tentang.html # Halaman tentang kami
│ ├── kontak.html # Halaman kontak
│ └── galeri.html # Halaman galeri
├── components/
│ ├── navbar.html # Navbar reusable
│ └── footer.html # Footer reusable
├── assets/
│ ├── css/
│ │ └── style.css # Main stylesheet
│ ├── js/
│ │ ├── loader.js # Component loader
│ │ ├── main.js # Main JavaScript
│ │ └── katalog.js # Katalog logic (pagination, filter, randomize)
│ └── images/
│ ├── bg.JPEG # Background image hero
│ ├── batik/ # Folder gambar batik (BC XXXX.jpg)
│ └── lukisan/ # Folder gambar lukisan
├── data/
│ ├── products.json # Data produk (homepage preview)
│ ├── gallery.json # Data galeri
│ └── lukisan.json # Data produk lukisan
└── README.md # Dokumentasi


---

## 🚀 Cara Menjalankan

### 1. Clone atau Download
```bash
git clone https://github.com/Septian126-jerry/karya-anak-emas.git
# atau download ZIP dan extract
