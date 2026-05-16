/**
 * KARYA ANAK EMAS - KATALOG.JS
 * Handles product catalog, pagination, and filtering
 * Version: 9.0.0 (Custom Order Selalu Terlihat di Setiap Halaman)
 */
// ============================================
// DATA PRODUK
// ============================================

// Data Batik (kode produk + harga)
// Harga Rp150.000 untuk kode tertentu, sisanya Rp175.000
const batikProductsData = [
  // Harga Rp150.000
  { code: "BC 0009", harga: 150000 },
  { code: "BC 0010", harga: 150000 },
  { code: "BC 0012", harga: 150000 },
  { code: "BC 0014", harga: 150000 },
  { code: "BC 0015", harga: 150000 },
  { code: "BC 0016", harga: 150000 },
  { code: "BC 0017", harga: 150000 },
  { code: "BC 0018", harga: 150000 },
  { code: "BC 0019", harga: 150000 },
  { code: "BC 0020", harga: 150000 },
  { code: "BC 0021", harga: 150000 },
  { code: "BC 0022", harga: 150000 },
  { code: "BC 0024", harga: 150000 },
  { code: "BC 0025", harga: 150000 },
  { code: "BC 0039", harga: 150000 },
  { code: "BC 0042", harga: 150000 },
  { code: "BC 0046", harga: 150000 },
  { code: "BC 0048", harga: 150000 },
  { code: "BC 0049", harga: 150000 },
  { code: "BC 0051", harga: 150000 },
  { code: "BC 0053", harga: 150000 },

  // Harga Rp175.000 (sisanya termasuk custom order)
  { code: "BC 0003", harga: 175000 },
  { code: "BC 0004", harga: 175000 },
  { code: "BC 0005", harga: 175000 },
  { code: "BC 0006", harga: 175000 },
  { code: "BC 0007", harga: 175000 },
  { code: "BC 0008", harga: 175000 },
  { code: "BC 0011", harga: 175000 },
  { code: "BC 0013", harga: 175000 },
  { code: "BC 0023", harga: 175000 },
  { code: "BC 0027", harga: 175000 },
  { code: "BC 0028", harga: 175000 },
  { code: "BC 0029", harga: 175000 },
  { code: "BC 0030", harga: 175000 },
  { code: "BC 0031", harga: 175000 },
  { code: "BC 0032", harga: 175000 },
  { code: "BC 0033", harga: 175000 },
  { code: "BC 0034", harga: 175000 },
  { code: "BC 0035", harga: 175000 },
  { code: "BC 0036", harga: 175000 },
  { code: "BC 0037", harga: 175000 },
  { code: "BC 0038", harga: 175000 },
  { code: "BC 0040", harga: 175000 },
  { code: "BC 0041", harga: 175000 },
  { code: "BC 0043", harga: 175000 },
  { code: "BC 0044", harga: 175000 },
  { code: "BC 0045", harga: 175000 },
  { code: "BC 0047", harga: 175000 },
  { code: "BC 0050", harga: 175000 },
  { code: "BC 0052", harga: 175000 },
];

// Data Custom Order (Pesanan Khusus)
const customOrderData = {
  active: true,
  code: "CUSTOM",
  nama: "✨ Pesanan Khusus (Custom) ✨",
  harga: 175000,
  deskripsi:
    "Pesan Batik dengan warna dan motif sesuai keinginan Anda. Tersedia berbagai pilihan warna, ukuran, dan motif. Silakan konsultasikan kebutuhan Anda melalui WhatsApp. Kami siap membantu menciptakan batik impian Anda!",
  gambar: "../assets/images/batik/custom-order.jpg",
  badge: "✨ CUSTOM ORDER ✨",
};

// Data Lukisan (akan diisi dari JSON)
let lukisanProductsData = [];

// ============================================
// KONFIGURASI
// ============================================
let catalogCurrentPage = 1;
let itemsPerPageCatalog = 9;
let catalogCurrentFilter = "all";
let catalogDisplayProducts = [];

// Base path untuk gambar
const batikImagePathCatalog = "../assets/images/batik/";
const lukisanImagePathCatalog = "../assets/images/lukisan/";

// Key untuk localStorage
const CATALOG_STORAGE_KEY = "karya_anak_emas_catalog_filter";

// ============================================
// FUNGSI UTILITY
// ============================================

// Fungsi untuk shuffle array
function shuffleArrayCatalog(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Fungsi Sort Stabil (berdasarkan nama/kode)
function sortProducts(products, filterType) {
  return [...products].sort((a, b) => {
    if (filterType === "Batik") {
      const codeA = a.code || "";
      const codeB = b.code || "";
      return codeA.localeCompare(codeB);
    } else {
      const nameA = (a.nama || a.code || "").toUpperCase();
      const nameB = (b.nama || b.code || "").toUpperCase();
      return nameA.localeCompare(nameB);
    }
  });
}

function saveCatalogFilter(filter) {
  localStorage.setItem(CATALOG_STORAGE_KEY, filter);
}

function getCatalogFilter() {
  return localStorage.getItem(CATALOG_STORAGE_KEY) || "all";
}

function formatRupiahCatalog(amount) {
  if (amount === null || amount === undefined) return "";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/[&<>]/g, function (m) {
    if (m === "&") return "&amp;";
    if (m === "<") return "&lt;";
    if (m === ">") return "&gt;";
    return m;
  });
}

// ============================================
// MEMUAT DATA LUKISAN
// ============================================

async function loadLukisanDataCatalog() {
  try {
    let basePath = "../data/lukisan.json";
    if (window.location.pathname.includes("/pages/")) {
      basePath = "../../data/lukisan.json";
    }
    const response = await fetch(basePath);
    if (!response.ok) throw new Error("Failed to load lukisan data");

    const data = await response.json();
    lukisanProductsData = Array.isArray(data) ? data : data.lukisan || [];

    console.log("✅ Lukisan products loaded:", lukisanProductsData.length);
    initCatalogAfterDataLoad();
  } catch (error) {
    console.error("❌ Error loading lukisan data:", error);
    lukisanProductsData = [];
    initCatalogAfterDataLoad();
  }
}

// ============================================
// FUNGSI UNTUK CUSTOM ORDER
// ============================================

function getCustomOrderAsProduct() {
  return {
    type: "custom",
    code: customOrderData.code,
    nama: customOrderData.nama,
    harga: customOrderData.harga,
    deskripsi: customOrderData.deskripsi,
    gambar: customOrderData.gambar,
    badge: customOrderData.badge,
  };
}

// ============================================
// FUNGSI UTAMA KATALOG
// ============================================

function getProductsByCatalogFilter() {
  let products = [];

  if (catalogCurrentFilter === "all") {
    // Filter SEMUA → DIACAK + CAMPUR (Custom Order akan ditambahkan di render)
    const batikFormatted = batikProductsData.map((item) => ({
      type: "batik",
      code: item.code,
      nama: item.code,
      harga: item.harga,
      deskripsi: null,
      gambar: `${batikImagePathCatalog}${item.code}.jpg`,
    }));

    products = [...batikFormatted, ...lukisanProductsData];
    products = shuffleArrayCatalog(products);
  } else if (catalogCurrentFilter === "Batik") {
    // Filter BATIK → URUT BERDASARKAN KODE
    products = batikProductsData.map((item) => ({
      type: "batik",
      code: item.code,
      nama: item.code,
      harga: item.harga,
      deskripsi: null,
      gambar: `${batikImagePathCatalog}${item.code}.jpg`,
    }));
    products = sortProducts(products, "Batik");
  } else if (catalogCurrentFilter === "Lukisan") {
    // Filter LUKISAN → URUT BERDASARKAN NAMA
    products = [...lukisanProductsData];
    products = sortProducts(products, "Lukisan");
  }

  return products;
}

// Fungsi untuk render dengan Custom Order yang SELALU TERLIHAT di setiap halaman
function renderProductsWithCustomOrder(products, currentPage, itemsPerPage) {
  // Untuk filter Lukisan, tidak menampilkan Custom Order
  if (catalogCurrentFilter === "Lukisan") {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return products.slice(startIndex, endIndex);
  }

  // Untuk filter Semua dan Batik: Custom Order selalu di awal setiap halaman
  const customProduct = getCustomOrderAsProduct();

  // Hitung berapa produk reguler per halaman (karena 1 slot untuk custom order)
  const regularPerPage = itemsPerPage - 1;

  // Hitung offset untuk produk reguler
  const regularOffset = (currentPage - 1) * regularPerPage;

  // Ambil produk reguler untuk halaman ini
  const regularProducts = products.slice(
    regularOffset,
    regularOffset + regularPerPage,
  );

  // Gabungkan: Custom Order di awal + produk reguler
  return [customProduct, ...regularProducts];
}

// ==================== RENDER PRODUCT CARD ====================

function renderCatalogProductCard(product) {
  // CUSTOM ORDER CARD
  if (product.type === "custom") {
    const descriptionText = escapeHtml(product.deskripsi || "").trim();
    const hasDescription = descriptionText.length > 0;
    const isLong = descriptionText.length > 150;
    const uniqueId = "custom-order";
    const descId = `desc-${uniqueId}`;

    return `
      <div class="product-card product-card-custom fade-in-up" data-code="${product.code}" data-type="custom" data-name="${escapeHtml(product.nama)}">
        <div class="product-badge-custom">${escapeHtml(product.badge)}</div>
        <div class="product-image-container product-image-contain">
          <img src="${product.gambar}" alt="${escapeHtml(product.nama)}" loading="lazy"
               onerror="this.src='https://placehold.co/400x500/0B1E3C/D4AF37?text=CUSTOM+ORDER'">
          <div class="product-overlay">
            <div class="wa-icon-overlay"><i class="fab fa-whatsapp"></i></div>
          </div>
        </div>
        <div class="product-info">
          <div class="product-title">${escapeHtml(product.nama)}</div>
          <div class="product-price">${formatRupiahCatalog(product.harga)}</div>
          <div class="product-code">${product.code}</div>
          
          ${
            hasDescription
              ? `
          <div class="product-desc" id="${descId}">
            ${
              isLong
                ? `
              <span class="desc-short">${descriptionText.substring(0, 150)}...</span>
              <span class="desc-full">${descriptionText}</span>
              <button class="desc-readmore" data-desc="${descId}">Baca Selengkapnya</button>
            `
                : `
              <span class="desc-full">${descriptionText}</span>
            `
            }
          </div>`
              : ""
          }
          
          <button class="btn-wa-card" data-code="${product.code}" data-name="${escapeHtml(product.nama)}">
            <i class="fab fa-whatsapp"></i>
            <span>💬 Konsultasi Custom Order</span>
          </button>
        </div>
      </div>
    `;
  }

  // BATIK CARD
  if (product.type === "batik") {
    return `
      <div class="product-card fade-in-up" data-code="${product.code}" data-type="batik">
        <div class="product-image-container product-image-contain">
          <img src="${product.gambar}" alt="${product.code}" loading="lazy"
               onerror="this.src='https://placehold.co/400x500/0B1E3C/D4AF37?text=${product.code.replace(" ", "+")}'">
          <div class="product-overlay">
            <div class="wa-icon-overlay"><i class="fab fa-whatsapp"></i></div>
          </div>
        </div>
        <div class="product-info">
          <div class="product-code">${product.code}</div>
          <div class="product-price">${formatRupiahCatalog(product.harga)}</div>
          <button class="btn-wa-card" data-code="${product.code}" data-name="${product.code}">
            <i class="fab fa-whatsapp"></i>
            <span>Pesan via WhatsApp</span>
          </button>
        </div>
      </div>
    `;
  }

  // LUKISAN CARD
  const descriptionText = escapeHtml(product.deskripsi || "").trim();
  const hasDescription = descriptionText.length > 0;
  const uniqueId = product.kode.replace(/[^a-zA-Z0-9]/g, "-");
  const descId = `desc-${uniqueId}`;
  const isLong = descriptionText.length > 150;

  return `
    <div class="product-card product-card-lukisan fade-in-up" data-code="${product.kode}" data-type="lukisan" data-name="${escapeHtml(product.nama)}">
      <div class="product-image-container product-image-contain">
        <img src="${product.gambar}" alt="${escapeHtml(product.nama)}" loading="lazy"
             onerror="this.src='https://placehold.co/400x500/0B1E3C/D4AF37?text=${encodeURIComponent(product.nama)}'">
        <div class="product-overlay">
          <div class="wa-icon-overlay"><i class="fab fa-whatsapp"></i></div>
        </div>
      </div>
      <div class="product-info">
        <div class="product-title">${escapeHtml(product.nama)}</div>
        <div class="product-price">${formatRupiahCatalog(product.harga)}</div>
        <div class="product-code">${product.kode}</div>
        
        ${
          hasDescription
            ? `
        <div class="product-desc" id="${descId}">
          ${
            isLong
              ? `
            <span class="desc-short">${descriptionText.substring(0, 150)}...</span>
            <span class="desc-full">${descriptionText}</span>
            <button class="desc-readmore" data-desc="${descId}">Baca Selengkapnya</button>
          `
              : `
            <span class="desc-full">${descriptionText}</span>
          `
          }
        </div>`
            : ""
        }
        
        <button class="btn-wa-card" data-code="${product.kode}" data-name="${escapeHtml(product.nama)}">
          <i class="fab fa-whatsapp"></i>
          <span>Pesan via WhatsApp</span>
        </button>
      </div>
    </div>
  `;
}

// ============================================
// RENDER & PAGINATION
// ============================================

function renderCatalogProducts() {
  const container = document.getElementById("catalog-products");
  const emptyState = document.getElementById("emptyState");
  if (!container) return;

  // Ambil semua produk berdasarkan filter (tanpa custom order di dalamnya)
  const allProducts = getProductsByCatalogFilter();

  // Untuk filter Lukisan: pagination normal (tanpa custom order)
  if (catalogCurrentFilter === "Lukisan") {
    const totalItems = allProducts.length;
    const totalPages = Math.ceil(totalItems / itemsPerPageCatalog);

    if (catalogCurrentPage < 1) catalogCurrentPage = 1;
    if (catalogCurrentPage > totalPages && totalPages > 0)
      catalogCurrentPage = totalPages;

    const startIndex = (catalogCurrentPage - 1) * itemsPerPageCatalog;
    const endIndex = startIndex + itemsPerPageCatalog;
    const paginatedProducts = allProducts.slice(startIndex, endIndex);

    if (paginatedProducts.length === 0 || totalItems === 0) {
      if (emptyState) emptyState.style.display = "block";
      container.innerHTML = "";
      renderCatalogPagination(0, 0);
      updateCatalogPaginationInfo(0, 0, 0);
      return;
    }

    if (emptyState) emptyState.style.display = "none";
    container.innerHTML = paginatedProducts
      .map((product) => renderCatalogProductCard(product))
      .join("");
    renderCatalogPagination(catalogCurrentPage, totalPages);
    updateCatalogPaginationInfo(startIndex, endIndex, totalItems);
  } else {
    // Untuk filter Semua dan Batik: Custom Order SELALU TERLIHAT di setiap halaman
    // Setiap halaman menampilkan 1 Custom Order + 8 produk reguler
    const regularPerPage = itemsPerPageCatalog - 1;
    const totalRegularItems = allProducts.length;
    const totalPages = Math.ceil(totalRegularItems / regularPerPage);

    // Hitung offset untuk produk reguler
    const regularOffset = (catalogCurrentPage - 1) * regularPerPage;
    const regularProducts = allProducts.slice(
      regularOffset,
      regularOffset + regularPerPage,
    );

    // Gabungkan Custom Order di awal setiap halaman
    const customProduct = getCustomOrderAsProduct();
    const paginatedProducts = [customProduct, ...regularProducts];

    // Hitung total items untuk info pagination
    const totalItemsWithCustom = totalRegularItems + totalPages;

    if (regularProducts.length === 0 && catalogCurrentPage === 1) {
      if (emptyState) emptyState.style.display = "block";
      container.innerHTML = "";
      renderCatalogPagination(0, 0);
      updateCatalogPaginationInfo(0, 0, 0);
      return;
    }

    if (emptyState) emptyState.style.display = "none";
    container.innerHTML = paginatedProducts
      .map((product) => renderCatalogProductCard(product))
      .join("");
    renderCatalogPagination(catalogCurrentPage, totalPages);

    // Update info pagination dengan informasi yang benar
    const startIndex = (catalogCurrentPage - 1) * regularPerPage + 1;
    const endIndex = Math.min(
      startIndex + regularPerPage - 1,
      totalRegularItems,
    );
    updateCatalogPaginationInfo(startIndex, endIndex, totalRegularItems);
  }

  attachCatalogWaButtons();
  attachCatalogCardClickEvents();
  initReadMoreButtons();
}

// Read More, Pagination, WhatsApp, Card Click
function initReadMoreButtons() {
  const container = document.getElementById("catalog-products");
  if (!container) return;
  container.removeEventListener("click", handleReadMoreClick);
  container.addEventListener("click", handleReadMoreClick);
}

function handleReadMoreClick(e) {
  if (!e.target.classList.contains("desc-readmore")) return;
  e.preventDefault();
  e.stopPropagation();

  const btn = e.target;
  const descContainer = btn.closest(".product-desc");
  if (!descContainer) return;

  const shortSpan = descContainer.querySelector(".desc-short");
  const fullSpan = descContainer.querySelector(".desc-full");
  const isExpanded = descContainer.classList.contains("expanded");

  if (isExpanded) {
    descContainer.classList.remove("expanded");
    if (shortSpan) shortSpan.style.display = "inline";
    if (fullSpan) fullSpan.style.display = "none";
    btn.textContent = "Baca Selengkapnya";
  } else {
    descContainer.classList.add("expanded");
    if (shortSpan) shortSpan.style.display = "none";
    if (fullSpan) fullSpan.style.display = "inline";
    btn.textContent = "Sembunyikan";
  }
}

function renderCatalogPagination(currentPage, totalPages) {
  const paginationContainer = document.getElementById("paginationContainer");
  if (!paginationContainer) return;
  if (totalPages <= 1) {
    paginationContainer.innerHTML = "";
    return;
  }

  let paginationHTML = `<button class="pagination-nav" id="catalogPrevPage" ${currentPage === 1 ? "disabled" : ""}><i class="fas fa-chevron-left"></i> Sebelumnya</button>`;

  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, currentPage + 2);

  if (startPage > 1) {
    paginationHTML += `<button class="pagination-btn" data-page="1">1</button>`;
    if (startPage > 2)
      paginationHTML += `<span class="pagination-ellipsis">...</span>`;
  }
  for (let i = startPage; i <= endPage; i++) {
    paginationHTML += `<button class="pagination-btn ${i === currentPage ? "active" : ""}" data-page="${i}">${i}</button>`;
  }
  if (endPage < totalPages) {
    if (endPage < totalPages - 1)
      paginationHTML += `<span class="pagination-ellipsis">...</span>`;
    paginationHTML += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
  }

  paginationHTML += `<button class="pagination-nav" id="catalogNextPage" ${currentPage === totalPages ? "disabled" : ""}>Selanjutnya <i class="fas fa-chevron-right"></i></button>`;

  paginationContainer.innerHTML = paginationHTML;

  document
    .querySelectorAll(".pagination-btn")
    .forEach((btn) => btn.addEventListener("click", handleCatalogPageClick));
  const prevBtn = document.getElementById("catalogPrevPage");
  const nextBtn = document.getElementById("catalogNextPage");
  if (prevBtn) prevBtn.addEventListener("click", handleCatalogPrevClick);
  if (nextBtn) nextBtn.addEventListener("click", handleCatalogNextClick);
}

function handleCatalogPageClick(e) {
  const page = parseInt(e.currentTarget.dataset.page);
  if (!isNaN(page) && page !== catalogCurrentPage) {
    catalogCurrentPage = page;
    renderCatalogProducts();
    scrollToCatalogSection();
  }
}

function handleCatalogPrevClick() {
  if (catalogCurrentPage > 1) {
    catalogCurrentPage--;
    renderCatalogProducts();
    scrollToCatalogSection();
  }
}

function handleCatalogNextClick() {
  // Hitung total pages berdasarkan filter
  const allProducts = getProductsByCatalogFilter();
  let totalPages = 0;

  if (catalogCurrentFilter === "Lukisan") {
    totalPages = Math.ceil(allProducts.length / itemsPerPageCatalog);
  } else {
    const regularPerPage = itemsPerPageCatalog - 1;
    totalPages = Math.ceil(allProducts.length / regularPerPage);
  }

  if (catalogCurrentPage < totalPages) {
    catalogCurrentPage++;
    renderCatalogProducts();
    scrollToCatalogSection();
  }
}

function scrollToCatalogSection() {
  const catalogSection = document.querySelector(".catalog-section");
  if (catalogSection)
    catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateCatalogPaginationInfo(startIndex, endIndex, totalItems) {
  const infoContainer = document.getElementById("paginationInfo");
  if (!infoContainer) return;
  if (totalItems > 0) {
    infoContainer.innerHTML = `Menampilkan ${startIndex} - ${endIndex} dari ${totalItems} produk reguler + Custom Order di setiap halaman`;
  } else {
    infoContainer.innerHTML = "";
  }
}

// WHATSAPP & CARD CLICK
function attachCatalogWaButtons() {
  document
    .querySelectorAll(".btn-wa-card")
    .forEach((btn) => btn.addEventListener("click", handleCatalogWaClick));
}

function handleCatalogWaClick(e) {
  e.preventDefault();
  e.stopPropagation();
  const code = e.currentTarget.dataset.code;
  const name = e.currentTarget.dataset.name || code;

  let message = "";
  if (code === "CUSTOM") {
    message = `Halo, saya tertarik dengan layanan Custom Order Batik dari Karya Anak Emas. Saya ingin konsultasi tentang warna dan motif. Apakah bisa dibantu?`;
  } else {
    message = `Halo, saya tertarik dengan produk ${name} (${code}) dari Karya Anak Emas. Apakah masih tersedia?`;
  }

  window.open(
    `https://wa.me/6285710755809?text=${encodeURIComponent(message)}`,
    "_blank",
  );
}

function attachCatalogCardClickEvents() {
  document
    .querySelectorAll(".product-card")
    .forEach((card) => card.addEventListener("click", handleCatalogCardClick));
}

function handleCatalogCardClick(e) {
  if (e.target.closest(".btn-wa-card") || e.target.closest(".desc-readmore"))
    return;
  const card = e.currentTarget;
  const code = card.dataset.code;
  const name = card.dataset.name || code;

  let message = "";
  if (code === "CUSTOM") {
    message = `Halo, saya tertarik dengan layanan Custom Order Batik dari Karya Anak Emas. Saya ingin konsultasi tentang warna dan motif. Apakah bisa dibantu?`;
  } else {
    message = `Halo, saya tertarik dengan produk ${name} (${code}) dari Karya Anak Emas. Apakah masih tersedia?`;
  }

  window.open(
    `https://wa.me/6285710755809?text=${encodeURIComponent(message)}`,
    "_blank",
  );
}

// FILTER
function initCatalogFilters() {
  document
    .querySelectorAll(".filter-btn")
    .forEach((btn) => btn.addEventListener("click", handleCatalogFilterClick));
}

function handleCatalogFilterClick(e) {
  catalogCurrentFilter = e.currentTarget.dataset.category;
  catalogCurrentPage = 1;
  saveCatalogFilter(catalogCurrentFilter);

  document
    .querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.remove("active"));
  e.currentTarget.classList.add("active");

  renderCatalogProducts();
}

// INITIALIZATION
function initCatalogAfterDataLoad() {
  console.log(
    "📦 Initializing catalog with Batik prices + Custom Order (always visible on every page)...",
  );
  const container = document.getElementById("catalog-products");
  if (!container) {
    setTimeout(initCatalogAfterDataLoad, 500);
    return;
  }

  catalogCurrentFilter = getCatalogFilter();
  catalogCurrentPage = 1;
  renderCatalogProducts();
  initCatalogFilters();

  const activeBtn = document.querySelector(
    `.filter-btn[data-category="${catalogCurrentFilter}"]`,
  );
  if (activeBtn) {
    document
      .querySelectorAll(".filter-btn")
      .forEach((btn) => btn.classList.remove("active"));
    activeBtn.classList.add("active");
  }

  const totalBatik = batikProductsData.length;
  const totalLukisan = lukisanProductsData.length;
  console.log(
    `✅ Catalog initialized - ${totalBatik} Batik items, ${totalLukisan} Lukisan items`,
  );
  console.log(
    `🎨 Custom Order: ${customOrderData.nama} - AKAN SELALU TERLIHAT DI SETIAP HALAMAN!`,
  );
}

// Start
loadLukisanDataCatalog();
