/**
 * KARYA ANAK EMAS - GALERI.JS
 * Handles gallery display, load more functionality, and video modal
 * Version: 1.0.0
 */

// ============================================
// KONFIGURASI
// ============================================
let galleryData = [];
let itemsToShow = 12;
let itemsPerLoad = 6;

// Base path
const imagePath = "../assets/galeri/";

// ============================================
// MEMUAT DATA GALERI
// ============================================

async function loadGalleryData() {
  try {
    let basePath = "../data/gallery.json";
    if (window.location.pathname.includes("/pages/")) {
      basePath = "../../data/gallery.json";
    }

    const response = await fetch(basePath);
    if (!response.ok) throw new Error("Failed to load gallery data");
    const data = await response.json();

    if (Array.isArray(data)) {
      galleryData = data;
    } else if (data.gallery && Array.isArray(data.gallery)) {
      galleryData = data.gallery;
    } else {
      galleryData = [];
    }

    console.log("✅ Gallery data loaded:", galleryData.length);

    // Pisahkan gambar dan video
    separateImagesAndVideos();

    // Render
    renderGallery();
    renderVideos();
  } catch (error) {
    console.error("❌ Error loading gallery data:", error);
    galleryData = getFallbackGalleryData();
    renderGallery();
    renderVideos();
  }
}

function getFallbackGalleryData() {
  return [
    {
      id: 1,
      type: "image",
      image: "../assets/galeri/placeholder.jpg",
      title: "Kegiatan Membatik",
      description: "Dokumentasi kegiatan",
    },
    {
      id: 2,
      type: "image",
      image: "../assets/galeri/placeholder.jpg",
      title: "Workshop Lukisan",
      description: "Dokumentasi workshop",
    },
    {
      id: 3,
      type: "video",
      videoId: "dQw4w9WgXcQ",
      thumbnail: "../assets/galeri/placeholder.jpg",
      title: "Video Kegiatan",
      description: "Video dokumentasi",
    },
  ];
}

// Pisahkan gambar dan video
let imageItems = [];
let videoItems = [];

function separateImagesAndVideos() {
  imageItems = galleryData.filter((item) => item.type === "image");
  videoItems = galleryData.filter((item) => item.type === "video");
  console.log(
    `📸 Images: ${imageItems.length}, 🎥 Videos: ${videoItems.length}`,
  );
}

// ============================================
// RENDER GALERI GAMBAR
// ============================================

function renderGallery() {
  const container = document.getElementById("galleryGrid");
  if (!container) return;

  const itemsToLoad = imageItems.slice(0, itemsToShow);

  if (itemsToLoad.length === 0) {
    container.innerHTML =
      '<p class="text-center">Belum ada galeri tersedia</p>';
    updateLoadMoreButton(0);
    return;
  }

  container.innerHTML = itemsToLoad
    .map(
      (item) => `
        <div class="gallery-item fade-in-up">
            <a href="${item.image}" data-lightbox="gallery" data-title="${item.title} - ${item.description || ""}">
                <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.src='https://placehold.co/400x500/0B1E3C/D4AF37?text=${encodeURIComponent(item.title)}'">
                <div class="gallery-overlay">
                    <h4>${escapeHtml(item.title)}</h4>
                    ${item.description ? `<p>${escapeHtml(item.description.substring(0, 60))}${item.description.length > 60 ? "..." : ""}</p>` : ""}
                    <i class="fas fa-search-plus"></i>
                </div>
            </a>
        </div>
    `,
    )
    .join("");

  // Update load more button
  updateLoadMoreButton(imageItems.length);

  // Reinitialize lightbox
  if (typeof lightbox !== "undefined") {
    lightbox.option({
      resizeDuration: 200,
      wrapAround: true,
      albumLabel: "Foto %1 dari %2",
    });
  }
}

function updateLoadMoreButton(totalItems) {
  const loadMoreContainer = document.getElementById("loadMoreContainer");
  if (!loadMoreContainer) return;

  if (itemsToShow < totalItems) {
    loadMoreContainer.style.display = "block";
  } else {
    loadMoreContainer.style.display = "none";
  }
}

// ============================================
// RENDER VIDEO
// ============================================

function renderVideos() {
  const container = document.getElementById("videoGrid");
  if (!container) return;

  if (videoItems.length === 0) {
    container.innerHTML = '<p class="text-center">Belum ada video tersedia</p>';
    return;
  }

  container.innerHTML = videoItems
    .map(
      (video) => `
        <div class="video-card fade-in-up">
            <div class="video-thumbnail" data-video-id="${video.videoId}">
                <img src="${video.thumbnail}" alt="${video.title}" loading="lazy" onerror="this.src='https://placehold.co/400x250/0B1E3C/D4AF37?text=${encodeURIComponent(video.title)}'">
                <div class="play-icon">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="video-caption">
                <h4>${escapeHtml(video.title)}</h4>
                ${video.description ? `<p>${escapeHtml(video.description.substring(0, 80))}${video.description.length > 80 ? "..." : ""}</p>` : ""}
            </div>
        </div>
    `,
    )
    .join("");

  // Attach video click events
  attachVideoClickEvents();
}

function attachVideoClickEvents() {
  const videoThumbnails = document.querySelectorAll(".video-thumbnail");
  videoThumbnails.forEach((thumb) => {
    thumb.removeEventListener("click", handleVideoClick);
    thumb.addEventListener("click", handleVideoClick);
  });
}

function handleVideoClick(e) {
  const videoId = e.currentTarget.dataset.videoId;
  openVideoModal(videoId);
}

// ============================================
// VIDEO MODAL
// ============================================

const modal = document.getElementById("videoModal");
const iframe = document.getElementById("videoIframe");
const closeBtn = document.querySelector(".video-modal-close");

function openVideoModal(videoId) {
  if (!modal || !iframe) return;
  iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  modal.style.display = "flex";
  document.body.style.overflow = "hidden";
}

function closeVideoModal() {
  if (!modal || !iframe) return;
  modal.style.display = "none";
  iframe.src = "";
  document.body.style.overflow = "";
}

if (closeBtn) {
  closeBtn.addEventListener("click", closeVideoModal);
}

if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeVideoModal();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && modal.style.display === "flex") {
    closeVideoModal();
  }
});

// ============================================
// LOAD MORE FUNCTIONALITY
// ============================================

function initLoadMore() {
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  if (!loadMoreBtn) return;

  loadMoreBtn.removeEventListener("click", handleLoadMore);
  loadMoreBtn.addEventListener("click", handleLoadMore);
}

function handleLoadMore() {
  itemsToShow += itemsPerLoad;
  renderGallery();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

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
// INITIALIZATION
// ============================================

function initGallery() {
  console.log("📸 Initializing gallery...");

  const container = document.getElementById("galleryGrid");
  if (!container) {
    console.log("Gallery container not found, retrying...");
    setTimeout(initGallery, 500);
    return;
  }

  itemsToShow = 12;
  loadGalleryData();
  initLoadMore();
}

// Start
initGallery();
