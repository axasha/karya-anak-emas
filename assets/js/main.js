  /**
   * KARYA ANAK EMAS - MAIN JAVASCRIPT
   * Handles all interactive features, animations, and data loading
   * Version: 1.2.0
   */

  // ============================================
  // GLOBAL VARIABLES
  // ============================================
  let productsData = [];
  let galleryData = [];
  let currentGalleryFilter = "all";
  let itemsToShow = 9;

  // Flag untuk cek halaman katalog
  const isCatalogPage = window.location.pathname.includes("katalog.html");

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================
  function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // ============================================
  // DATA LOADING
  // ============================================
  async function loadProducts() {
    if (isCatalogPage) {
      console.log(
        "📄 Catalog page detected - skipping product load from main.js",
      );
      return;
    }

    try {
      let basePath = "../data/products.json";
      if (window.location.pathname.includes("/pages/")) {
        basePath = "../../data/products.json";
      }

      const response = await fetch(basePath);
      if (!response.ok) throw new Error("Failed to load products");
      const data = await response.json();

      if (Array.isArray(data)) {
        productsData = data;
      } else if (data.products && Array.isArray(data.products)) {
        productsData = data.products;
      } else {
        productsData = [];
      }

      console.log("✅ Products loaded:", productsData.length);
      renderPreviewProducts();
    } catch (error) {
      console.error("❌ Error loading products:", error);
    }
  }

  async function loadGallery() {
    try {
      let basePath = "../data/gallery.json";
      if (window.location.pathname.includes("/pages/")) {
        basePath = "../../data/gallery.json";
      }

      const response = await fetch(basePath);
      if (!response.ok) throw new Error("Failed to load gallery");
      const data = await response.json();

      if (Array.isArray(data)) {
        galleryData = data;
      } else if (data.gallery && Array.isArray(data.gallery)) {
        galleryData = data.gallery;
      } else {
        galleryData = [];
      }

      console.log("✅ Gallery loaded:", galleryData.length);
      renderGallery();
    } catch (error) {
      console.error("❌ Error loading gallery:", error);
      galleryData = getFallbackGallery();
      renderGallery();
    }
  }

  function getFallbackGallery() {
    return [
      {
        id: 1,
        image: "https://picsum.photos/id/20/400/500",
        category: "produk",
        title: "Batik Tulis",
      },
      {
        id: 2,
        image: "https://picsum.photos/id/21/400/500",
        category: "kegiatan",
        title: "Workshop Membatik",
      },
      {
        id: 3,
        image: "https://picsum.photos/id/22/400/500",
        category: "produk",
        title: "Lukisan Abstrak",
      },
      {
        id: 4,
        image: "https://picsum.photos/id/23/400/500",
        category: "workshop",
        title: "Pelatihan Lukis",
      },
      {
        id: 5,
        image: "https://picsum.photos/id/24/400/500",
        category: "kegiatan",
        title: "Pameran Produk",
      },
      {
        id: 6,
        image: "https://picsum.photos/id/25/400/500",
        category: "produk",
        title: "Batik Mega Mendung",
      },
    ];
  }

  // ============================================
  // RENDER FUNCTIONS
  // ============================================
  function renderPreviewProducts() {
    const container = document.getElementById("preview-products");
    if (!container) return;

    if (!productsData || productsData.length === 0) {
      container.innerHTML = '<p class="text-center">Loading produk...</p>';
      return;
    }

    const preview = productsData.slice(0, 3);
    if (preview.length === 0) {
      container.innerHTML =
        '<p class="text-center">Belum ada produk tersedia</p>';
      return;
    }

    container.innerHTML = preview
      .map(
        (product) => `
      <div class="product-card" data-id="${product.id}" data-name="${product.nama}" data-price="${product.harga}">
        <img src="${product.gambar}" alt="${product.nama}" loading="lazy" onerror="this.src='https://picsum.photos/300/280?random=${product.id}'">
        <div class="product-info">
          <div class="product-title">${product.nama}</div>
          <div class="product-price">${formatRupiah(product.harga)}</div>
          <div class="product-code">${product.kode}</div>
          <button class="btn-detail-wa" data-name="${product.nama}">
            <i class="fab fa-whatsapp"></i> Pesan via WA
          </button>
        </div>
      </div>
    `,
      )
      .join("");

    attachHomepageWaButtons();
  }

  function renderGallery() {
    const container = document.getElementById("galleryGrid");
    if (!container) return;

    let filtered = [...galleryData];
    if (currentGalleryFilter !== "all") {
      filtered = galleryData.filter(
        (item) => item.category === currentGalleryFilter,
      );
    }

    const itemsToLoad = filtered.slice(0, itemsToShow);

    if (itemsToLoad.length === 0) {
      container.innerHTML =
        '<p class="text-center">Belum ada gallery tersedia</p>';
      return;
    }

    container.innerHTML = itemsToLoad
      .map(
        (item) => `
      <div class="gallery-item fade-in-up" data-category="${item.category}">
        <a href="${item.image}" data-lightbox="gallery" data-title="${item.title}">
          <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.src='https://picsum.photos/400/500?random=${item.id}'">
          <div class="gallery-overlay">
            <h4>${item.title}</h4>
          </div>
        </a>
      </div>
    `,
      )
      .join("");

    const loadMoreContainer = document.getElementById("loadMoreContainer");
    if (loadMoreContainer) {
      loadMoreContainer.style.display =
        itemsToShow < filtered.length ? "block" : "none";
    }

    if (typeof lightbox !== "undefined") {
      lightbox.option({
        resizeDuration: 200,
        wrapAround: true,
        albumLabel: "Foto %1 dari %2",
      });
    }
  }

  // ============================================
  // WHATSAPP INTEGRATION (HOMEPAGE)
  // ============================================
  function attachHomepageWaButtons() {
    const waButtons = document.querySelectorAll(".btn-detail-wa");
    waButtons.forEach((btn) => {
      btn.removeEventListener("click", handleHomepageWaClick);
      btn.addEventListener("click", handleHomepageWaClick);
    });
  }

  function handleHomepageWaClick(e) {
    e.preventDefault();
    e.stopPropagation();
    const productName = e.currentTarget.dataset.name;
    const message = `Halo, saya tertarik dengan produk ${productName} dari Karya Anak Emas. Apakah masih tersedia?`;
    const waNumber = "6285710755809";
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank");
  }

  // ============================================
  // GALLERY FILTER
  // ============================================
  function initGalleryFilters() {
    const filterBtns = document.querySelectorAll(".gallery-filter-btn");
    if (filterBtns.length === 0) return;

    filterBtns.forEach((btn) => {
      btn.removeEventListener("click", handleGalleryFilterClick);
      btn.addEventListener("click", handleGalleryFilterClick);
    });
  }

  function handleGalleryFilterClick(e) {
    const category = e.currentTarget.dataset.filter;
    currentGalleryFilter = category;
    itemsToShow = 9;

    document
      .querySelectorAll(".gallery-filter-btn")
      .forEach((btn) => btn.classList.remove("active"));
    e.currentTarget.classList.add("active");
    renderGallery();
  }

  function initLoadMore() {
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    if (!loadMoreBtn) return;
    loadMoreBtn.removeEventListener("click", handleLoadMore);
    loadMoreBtn.addEventListener("click", handleLoadMore);
  }

  function handleLoadMore() {
    itemsToShow += 6;
    renderGallery();
  }

  // ============================================
  // NAVBAR SCROLL EFFECT
  // ============================================
  function initNavbarScroll() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;
    window.addEventListener(
      "scroll",
      debounce(() => {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
      }, 10),
    );
  }

  // ============================================
  // HAMBURGER MENU
  // ============================================
  function initHamburger() {
    const hamburger = document.getElementById("hamburger");
    const navLinks = document.getElementById("navLinks");
    if (!hamburger || !navLinks) return;

    // Remove existing listeners by cloning
    const newHamburger = hamburger.cloneNode(true);
    hamburger.parentNode.replaceChild(newHamburger, hamburger);

    const newNavLinks = navLinks.cloneNode(true);
    navLinks.parentNode.replaceChild(newNavLinks, navLinks);

    const finalHamburger = document.getElementById("hamburger");
    const finalNavLinks = document.getElementById("navLinks");

    if (!finalHamburger || !finalNavLinks) return;

    finalHamburger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      finalHamburger.classList.toggle("active");
      finalNavLinks.classList.toggle("active");
      document.body.style.overflow = finalNavLinks.classList.contains("active")
        ? "hidden"
        : "";
    });

    finalNavLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        finalHamburger.classList.remove("active");
        finalNavLinks.classList.remove("active");
        document.body.style.overflow = "";
      });
    });

    document.addEventListener("click", (e) => {
      if (
        finalNavLinks.classList.contains("active") &&
        !finalNavLinks.contains(e.target) &&
        !finalHamburger.contains(e.target)
      ) {
        finalHamburger.classList.remove("active");
        finalNavLinks.classList.remove("active");
        document.body.style.overflow = "";
      }
    });
  }

  // ============================================
  // SCROLL REVEAL ANIMATION
  // ============================================
  function initScrollReveal() {
    const elements = document.querySelectorAll(
      ".pillar-card, .product-card, .team-card, .testimoni-card, .kontak-info-card",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("fade-in-up");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
    );
    elements.forEach((el) => observer.observe(el));
  }

  // ============================================
  // COUNT UP ANIMATION
  // ============================================
  function initCountUp() {
    const counters = document.querySelectorAll(".impact-number[data-count]");
    if (counters.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const counter = entry.target;
            const target = parseInt(counter.dataset.count);
            let current = 0;
            const increment = target / 50;
            const updateCounter = () => {
              current += increment;
              if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
              } else {
                counter.textContent = target;
              }
            };
            updateCounter();
            observer.unobserve(counter);
          }
        });
      },
      { threshold: 0.5 },
    );
    counters.forEach((counter) => observer.observe(counter));
  }

  // ============================================
  // VIDEO MODAL
  // ============================================
  function initVideoModal() {
    const videoThumbnails = document.querySelectorAll(".video-thumbnail");
    const modal = document.getElementById("videoModal");
    const iframe = document.getElementById("videoIframe");
    const closeBtn = document.querySelector(".video-modal-close");

    if (!videoThumbnails.length || !modal || !iframe) return;

    videoThumbnails.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        iframe.src = thumb.dataset.video;
        modal.style.display = "flex";
        document.body.style.overflow = "hidden";
      });
    });

    const closeModal = () => {
      modal.style.display = "none";
      iframe.src = "";
      document.body.style.overflow = "";
    };

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.style.display === "flex") closeModal();
    });
  }

  // ============================================
  // SMOOTH SCROLL
  // ============================================
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        const target = document.querySelector(this.getAttribute("href"));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  // ============================================
  // INITIALIZE
  // ============================================
  function init() {
    console.log("🚀 Initializing Karya Anak Emas website...");

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        loadProducts();
        loadGallery();
        initFeatures();
      });
    } else {
      loadProducts();
      loadGallery();
      initFeatures();
    }
  }

  function initFeatures() {
    initNavbarScroll();
    initHamburger();
    initSmoothScroll();
    initScrollReveal();
    initCountUp();
    initVideoModal();

    document.addEventListener("componentsLoaded", () => {
      console.log("🎯 Components ready, initializing gallery features...");
      initGalleryFilters();
      initLoadMore();
    });

    setTimeout(() => {
      initGalleryFilters();
      initLoadMore();
    }, 500);
  }

  init();
