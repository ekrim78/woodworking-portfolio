// ---------- Footer year ----------
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---------- Mobile nav toggle ----------
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

// ---------- Gallery data ----------
// Update name/wood/dims for each piece with your real specs.
const PIECES = [
  {
    name: "Oak Sideboard",
    category: "casework",
    image: "images/gallery/oak-sideboard-angle.jpg",
    wood: "Solid white oak, spalted wood door panel",
    dims: "Dimensions on request",
    wide: true,
  },
  {
    name: "Oak Sideboard",
    category: "casework",
    image: "images/gallery/oak-sideboard-front.jpg",
    wood: "Solid white oak, spalted wood door panel",
    dims: "Dimensions on request",
  },
  {
    name: "Walnut Cabinet",
    category: "casework",
    image: "images/gallery/walnut-cabinet-front.jpg",
    wood: "Solid walnut, bone/fretwork inlay door",
    dims: "Dimensions on request",
  },
  {
    name: "Walnut Cabinet",
    category: "casework",
    image: "images/gallery/walnut-cabinet-drawers.jpg",
    wood: "Solid walnut, dovetailed drawers",
    dims: "Dimensions on request",
  },
  {
    name: "Walnut Keepsake Box",
    category: "small",
    image: "images/gallery/walnut-box-closed.jpg",
    wood: "Solid walnut, figured wood lid",
    dims: "Dimensions on request",
  },
  {
    name: "Walnut Keepsake Box",
    category: "small",
    image: "images/gallery/walnut-box-open.jpg",
    wood: "Solid walnut, compartmented interior",
    dims: "Dimensions on request",
  },
  {
    name: "Walnut Keepsake Box",
    category: "small",
    image: "images/gallery/walnut-box-detail.jpg",
    wood: "Solid walnut, mitered corner detail",
    dims: "Dimensions on request",
  },
];

// ---------- Render gallery ----------
const galleryGrid = document.getElementById("galleryGrid");

function renderGallery(filter) {
  if (!galleryGrid) return;
  galleryGrid.innerHTML = "";
  const filtered = filter === "all" ? PIECES : PIECES.filter((p) => p.category === filter);

  filtered.forEach((piece) => {
    const item = document.createElement("div");
    item.className = "gallery-item" + (piece.wide ? " wide" : "");
    item.dataset.name = piece.name;
    item.innerHTML = `
      <img src="${piece.image}" alt="${piece.name}" loading="lazy" />
      <div class="gallery-caption">
        <span class="piece-name">${piece.name}</span>
        <span class="piece-meta">${piece.wood} &middot; ${piece.dims}</span>
      </div>
    `;
    item.addEventListener("click", () => openLightbox(piece, filtered));
    galleryGrid.appendChild(item);
  });
}

if (galleryGrid) {
  renderGallery("all");

  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery(btn.dataset.filter);
    });
  });
}

// ---------- Lightbox ----------
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxName = document.getElementById("lightboxName");
const lightboxMeta = document.getElementById("lightboxMeta");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

let currentSet = [];
let currentIndex = 0;

function openLightbox(piece, set) {
  currentSet = set;
  currentIndex = set.indexOf(piece);
  showLightboxItem();
  lightbox.classList.add("open");
}

function showLightboxItem() {
  const piece = currentSet[currentIndex];
  lightboxImg.src = piece.image;
  lightboxImg.alt = piece.name;
  lightboxName.textContent = piece.name;
  lightboxMeta.textContent = `${piece.wood} · ${piece.dims}`;
}

function closeLightbox() {
  lightbox.classList.remove("open");
}

if (lightbox) {
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightboxPrev.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + currentSet.length) % currentSet.length;
    showLightboxItem();
  });
  lightboxNext.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % currentSet.length;
    showLightboxItem();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") lightboxPrev.click();
    if (e.key === "ArrowRight") lightboxNext.click();
  });
}
