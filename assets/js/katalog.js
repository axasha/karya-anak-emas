/**
 * KARYA ANAK EMAS - KATALOG.JS
 * Handles product catalog, pagination, and filtering
 * Version: 7.3.0 (Smart Shuffle + Stable Sort)
 */
// ============================================
// DATA PRODUK
// ============================================
// Data Batik (kode produk saja)
const batikProductsData = [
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
      return a.code.localeCompare(b.code);
    } else {
      // Lukisan atau default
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
// FUNGSI UTAMA KATALOG (PERBAIKAN UTAMA)
// ============================================
function getProductsByCatalogFilter() {
  let products = [];

  if (catalogCurrentFilter === "all") {
    // === FILTER SEMUA → DIACAK + CAMPUR ===
    const batikFormatted = batikProductsData.map((code) => ({
      type: "batik",
      code: code,
      nama: code,
      harga: null,
      deskripsi: null,
      gambar: `${batikImagePathCatalog}${code}.jpg`,
    }));

    products = [...batikFormatted, ...lukisanProductsData];
    return shuffleArrayCatalog(products); // Acak total
  } else if (catalogCurrentFilter === "Batik") {
    // === FILTER BATIK → URUT BERDASARKAN KODE (STABIL) ===
    products = batikProductsData.map((code) => ({
      type: "batik",
      code: code,
      nama: code,
      harga: null,
      deskripsi: null,
      gambar: `${batikImagePathCatalog}${code}.jpg`,
    }));
    return sortProducts(products, "Batik");
  } else if (catalogCurrentFilter === "Lukisan") {
    // === FILTER LUKISAN → URUT BERDASARKAN NAMA (STABIL) ===
    products = [...lukisanProductsData];
    return sortProducts(products, "Lukisan");
  }

  return [];
}

// ==================== RENDER PRODUCT CARD ====================
function renderCatalogProductCard(product) {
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
          <button class="btn-wa-card" data-code="${product.code}" data-name="${product.code}">
            <i class="fab fa-whatsapp"></i>
            <span>Pesan via WhatsApp</span>
          </button>
        </div>
      </div>
    `;
  } else {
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
}

// ============================================
// RENDER & PAGINATION (tetap sama)
// ============================================
function renderCatalogProducts() {
  const container = document.getElementById("catalog-products");
  const emptyState = document.getElementById("emptyState");
  if (!container) return;

  catalogDisplayProducts = getProductsByCatalogFilter();
  const totalItems = catalogDisplayProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPageCatalog);

  if (catalogCurrentPage < 1) catalogCurrentPage = 1;
  if (catalogCurrentPage > totalPages && totalPages > 0)
    catalogCurrentPage = totalPages;

  const startIndex = (catalogCurrentPage - 1) * itemsPerPageCatalog;
  const endIndex = startIndex + itemsPerPageCatalog;
  const paginatedProducts = catalogDisplayProducts.slice(startIndex, endIndex);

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

  attachCatalogWaButtons();
  attachCatalogCardClickEvents();
  initReadMoreButtons();
}

// Read More, Pagination, WhatsApp, Filter, dan Initialization tetap sama seperti sebelumnya.
// (Saya tidak ubah bagian ini agar tidak merusak fungsi lain)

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

// Pagination, WA, Card Click, Filter, Initialization (tidak diubah)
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
  const totalPages = Math.ceil(
    catalogDisplayProducts.length / itemsPerPageCatalog,
  );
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
    const showing = Math.min(endIndex, totalItems);
    infoContainer.innerHTML = `Menampilkan ${startIndex + 1} - ${showing} dari ${totalItems} produk`;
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
  const message = `Halo, saya tertarik dengan produk ${name} (${code}) dari Karya Anak Emas. Apakah masih tersedia?`;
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
  const message = `Halo, saya tertarik dengan produk ${name} (${code}) dari Karya Anak Emas. Apakah masih tersedia?`;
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
  console.log("📦 Initializing catalog...");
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

  console.log(
    `✅ Catalog initialized - ${batikProductsData.length} Batik & ${lukisanProductsData.length} Lukisan`,
  );
}

// Start
loadLukisanDataCatalog();
