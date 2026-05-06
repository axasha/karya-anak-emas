/**
 * KARYA ANAK EMAS - KATALOG.JS
 * Handles product catalog, pagination, and filtering
 * Version: 2.0.0
 */

// ============================================
// DATA PRODUK BATIK
// ============================================
const batikProducts = [
  "BC 0003",
  "BC 0004",
  "BC 0005",
  "BC 0006",
  "BC 0007",
  "BC 0008",
  "BC 0009",
  "BC 0010",
  "BC 0011",
  "BC 0012",
  "BC 0013",
  "BC 0014",
  "BC 0015",
  "BC 0016",
  "BC 0017",
  "BC 0018",
  "BC 0019",
  "BC 0020",
  "BC 0021",
  "BC 0022",
  "BC 0023",
  "BC 0024",
  "BC 0025",
  "BC 0027",
  "BC 0028",
  "BC 0029",
  "BC 0030",
  "BC 0031",
  "BC 0032",
  "BC 0033",
  "BC 0034",
  "BC 0035",
  "BC 0036",
  "BC 0037",
  "BC 0038",
  "BC 0039",
  "BC 0040",
  "BC 0041",
  "BC 0042",
  "BC 0043",
  "BC 0044",
  "BC 0045",
  "BC 0046",
  "BC 0047",
  "BC 0048",
  "BC 0049",
  "BC 0050",
  "BC 0051",
  "BC 0052",
  "BC 0053",
];

// Data Lukisan (akan ditambahkan nanti)
const lukisanProducts = [];

// ============================================
// KONFIGURASI
// ============================================
let currentPage = 1;
let itemsPerPage = 10;
let currentFilter = "all";
let currentDisplayProducts = [...batikProducts]; // Produk yang sedang ditampilkan berdasarkan filter

// Base path untuk gambar
const imagePath = "../assets/images/batik/";

// ============================================
// FUNGSI UTAMA
// ============================================

// Fungsi untuk mendapatkan produk berdasarkan filter
function getProductsByFilter() {
  if (currentFilter === "all") {
    return [...batikProducts];
  } else if (currentFilter === "Batik") {
    return [...batikProducts];
  } else if (currentFilter === "Lukisan") {
    return [...lukisanProducts];
  }
  return [...batikProducts];
}

// Fungsi untuk render produk
function renderProducts() {
  const container = document.getElementById("catalog-products");
  const emptyState = document.getElementById("emptyState");

  if (!container) return;

  // Ambil produk berdasarkan filter
  currentDisplayProducts = getProductsByFilter();

  // Hitung total halaman
  const totalItems = currentDisplayProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Validasi currentPage
  if (currentPage < 1) currentPage = 1;
  if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;

  // Hitung indeks
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = currentDisplayProducts.slice(startIndex, endIndex);

  // Tampilkan empty state jika tidak ada produk
  if (paginatedProducts.length === 0 || totalItems === 0) {
    if (emptyState) emptyState.style.display = "block";
    container.innerHTML = "";
    renderPagination(0, 0);
    updatePaginationInfo(0, 0, 0);
    return;
  }

  if (emptyState) emptyState.style.display = "none";

  // Render produk
  container.innerHTML = paginatedProducts
    .map(
      (product) => `
        <div class="product-card fade-in-up" data-code="${product}">
            <div class="product-image-container">
                <img src="${imagePath}${product}.jpg" 
                     alt="${product}" 
                     loading="lazy"
                     onerror="this.src='https://placehold.co/400x500/0B1E3C/D4AF37?text=${product.replace(" ", "+")}'">
                <div class="product-overlay">
                    <div class="wa-icon-overlay">
                        <i class="fab fa-whatsapp"></i>
                    </div>
                </div>
            </div>
            <div class="product-info">
                <div class="product-code">${product}</div>
                <button class="btn-wa-card" data-code="${product}">
                    <i class="fab fa-whatsapp"></i>
                    <span>Pesan via WhatsApp</span>
                </button>
            </div>
        </div>
    `,
    )
    .join("");

  // Render pagination
  renderPagination(currentPage, totalPages);

  // Update info pagination
  updatePaginationInfo(startIndex, endIndex, totalItems);

  // Attach event listeners ke tombol WA
  attachWaButtons();
  attachCardClickEvents();
}

// Fungsi untuk render pagination
function renderPagination(currentPage, totalPages) {
  const paginationContainer = document.getElementById("paginationContainer");
  if (!paginationContainer) return;

  if (totalPages <= 1) {
    paginationContainer.innerHTML = "";
    return;
  }

  let paginationHTML = `
        <button class="pagination-nav" id="prevPage" ${currentPage === 1 ? "disabled" : ""}>
            <i class="fas fa-chevron-left"></i> Sebelumnya
        </button>
    `;

  // Tentukan range halaman yang ditampilkan (maksimal 5 halaman)
  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, currentPage + 2);

  // Tambah ke awal jika perlu
  if (startPage > 1) {
    paginationHTML += `<button class="pagination-btn" data-page="1">1</button>`;
    if (startPage > 2) {
      paginationHTML += `<span class="pagination-ellipsis">...</span>`;
    }
  }

  // Tombol halaman utama
  for (let i = startPage; i <= endPage; i++) {
    paginationHTML += `
            <button class="pagination-btn ${i === currentPage ? "active" : ""}" data-page="${i}">
                ${i}
            </button>
        `;
  }

  // Tambah ke akhir jika perlu
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      paginationHTML += `<span class="pagination-ellipsis">...</span>`;
    }
    paginationHTML += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
  }

  paginationHTML += `
        <button class="pagination-nav" id="nextPage" ${currentPage === totalPages ? "disabled" : ""}>
            Selanjutnya <i class="fas fa-chevron-right"></i>
        </button>
    `;

  paginationContainer.innerHTML = paginationHTML;

  // Event listeners untuk tombol halaman
  document.querySelectorAll(".pagination-btn").forEach((btn) => {
    btn.removeEventListener("click", handlePageClick);
    btn.addEventListener("click", handlePageClick);
  });

  // Event listeners untuk tombol navigasi
  const prevBtn = document.getElementById("prevPage");
  const nextBtn = document.getElementById("nextPage");

  if (prevBtn) {
    prevBtn.removeEventListener("click", handlePrevClick);
    prevBtn.addEventListener("click", handlePrevClick);
  }

  if (nextBtn) {
    nextBtn.removeEventListener("click", handleNextClick);
    nextBtn.addEventListener("click", handleNextClick);
  }
}

// Handler untuk klik halaman
function handlePageClick(e) {
  const page = parseInt(e.currentTarget.dataset.page);
  if (!isNaN(page) && page !== currentPage) {
    currentPage = page;
    renderProducts();
    // Scroll ke atas produk
    const catalogSection = document.querySelector(".catalog-section");
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
}

// Handler untuk tombol sebelumnya
function handlePrevClick(e) {
  if (currentPage > 1) {
    currentPage--;
    renderProducts();
    const catalogSection = document.querySelector(".catalog-section");
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
}

// Handler untuk tombol selanjutnya
function handleNextClick(e) {
  const totalItems = currentDisplayProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (currentPage < totalPages) {
    currentPage++;
    renderProducts();
    const catalogSection = document.querySelector(".catalog-section");
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
}

// Update info pagination
function updatePaginationInfo(startIndex, endIndex, totalItems) {
  const infoContainer = document.getElementById("paginationInfo");
  if (!infoContainer) return;

  if (totalItems > 0) {
    const showing = Math.min(endIndex, totalItems);
    infoContainer.innerHTML = `Menampilkan ${startIndex + 1} - ${showing} dari ${totalItems} produk`;
  } else {
    infoContainer.innerHTML = "";
  }
}

// ============================================
// WHATSAPP INTEGRATION
// ============================================

// Attach event ke tombol WA
function attachWaButtons() {
  const waButtons = document.querySelectorAll(".btn-wa-card");
  waButtons.forEach((btn) => {
    btn.removeEventListener("click", handleWaClick);
    btn.addEventListener("click", handleWaClick);
  });
}

// Handler klik tombol WA
function handleWaClick(e) {
  e.preventDefault();
  e.stopPropagation();
  const productCode = e.currentTarget.dataset.code;
  const message = `Halo, saya tertarik dengan produk ${productCode} dari Karya Anak Emas. Apakah masih tersedia?`;
  const waNumber = "6285710755809";
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  window.open(waUrl, "_blank");
}

// Attach event ke seluruh card (klik di luar tombol)
function attachCardClickEvents() {
  const productCards = document.querySelectorAll(".product-card");
  productCards.forEach((card) => {
    card.removeEventListener("click", handleCardClick);
    card.addEventListener("click", handleCardClick);
  });
}

// Handler klik card
function handleCardClick(e) {
  // Jangan trigger jika yang diklik adalah tombol atau di dalam tombol
  if (e.target.closest(".btn-wa-card")) return;

  const card = e.currentTarget;
  const productCode = card.dataset.code;
  if (productCode) {
    const message = `Halo, saya tertarik dengan produk ${productCode} dari Karya Anak Emas. Apakah masih tersedia?`;
    const waNumber = "6285710755809";
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank");
  }
}

// ============================================
// FILTER FUNCTIONALITY
// ============================================

// Inisialisasi filter
function initFilters() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  if (filterBtns.length === 0) return;

  filterBtns.forEach((btn) => {
    btn.removeEventListener("click", handleFilterClick);
    btn.addEventListener("click", handleFilterClick);
  });
}

// Handler klik filter
function handleFilterClick(e) {
  const category = e.currentTarget.dataset.category;

  // Update current filter
  currentFilter = category;

  // Reset ke halaman 1 saat filter berubah
  currentPage = 1;

  // Update active class pada tombol filter
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.remove("active");
  });
  e.currentTarget.classList.add("active");

  // Render ulang produk dengan filter baru
  renderProducts();

  // Log untuk debugging
  console.log(`Filter changed to: ${category}`);
}

// ============================================
// INITIALIZATION
// ============================================

// Fungsi utama untuk inisialisasi katalog
function initCatalog() {
  console.log("📦 Initializing catalog with pagination and filters...");

  // Pastikan container ada
  const container = document.getElementById("catalog-products");
  if (!container) {
    console.log("Catalog container not found, retrying in 500ms...");
    setTimeout(initCatalog, 500);
    return;
  }

  // Set initial currentPage ke 1
  currentPage = 1;
  currentFilter = "all";

  // Render produk pertama kali
  renderProducts();

  // Inisialisasi filter
  initFilters();

  console.log(
    `✅ Catalog initialized with ${batikProducts.length} products, ${itemsPerPage} items per page`,
  );
}

// Jalankan saat DOM siap
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCatalog);
} else {
  initCatalog();
}
