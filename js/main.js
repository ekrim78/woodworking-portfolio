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
// Replace image paths with your own processed (white-background) photos.
// Run tools/remove_bg.py on your raw photos first — see tools/README.md.
const PIECES = [
  {
    name: "Live-Edge Walnut Dining Table",
    category: "tables",
    image: "images/gallery/placeholder-1.svg",
    wood: "Black walnut, steel base",
    dims: '84" L x 38" W x 30" H',
    wide: true,
  },
  {
    name: "White Oak Dovetailed Sideboard",
    category: "casework",
    image: "images/gallery/placeholder-2.svg",
    wood: "White oak, brass hardware",
    dims: '62" L x 20" W x 32" H',
  },
  {
    name: "Windsor-Style Side Chair",
    category: "seating",
    image: "images/gallery/placeholder-3.svg",
    wood: "Steam-bent hickory, pine seat",
    dims: '20" W x 22" D x 38" H',
  },
  {
    name: "Cherry Cutting Board Set",
    category: "small",
    image: "images/gallery/placeholder-4.svg",
    wood: "Cherry, maple, walnut",
    dims: 'Various, 12"–18" L',
  },
  {
    name: "Trestle Farm Table",
    category: "tables",
    image: "images/gallery/placeholder-5.svg",
    wood: "White oak",
    dims: '96" L x 40" W x 30" H',
  },
  {
    name: "Ladder-Back Dining Chairs (Set of 6)",
    category: "seating",
    image: "images/gallery/placeholder-6.svg",
    wood: "Black walnut, rush seats",
    dims: '18" W x 20" D x 40" H',
  },
  {
    name: "Floating Bathroom Vanity",
    category: "casework",
    image: "images/gallery/placeholder-7.svg",
    wood: "Walnut, waterproof finish",
    dims: '48" L x 21" W x 20" H',
    wide: true,
  },
  {
    name: "Dovetailed Jewelry Box",
    category: "small",
    image: "images/gallery/placeholder-8.svg",
    wood: "Maple, walnut, velvet lining",
    dims: '10" L x 7" W x 4" H',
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
