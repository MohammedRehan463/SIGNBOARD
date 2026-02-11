// Helpers
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Elements
const navToggle = $("#navToggle");
const navMenu = $("#navMenu");
const dropdownBtn = $("#servicesDropdownBtn");
const dropdownPanel = $("#servicesDropdown");
const toTop = $("#toTop");
const yearEl = $("#year");
const themeToggle = $("#themeToggle");

// ====== Mobile menu toggle
if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Close menu on link click (mobile)

  $$(".nav__link, .dropdown__item").forEach((a) => {
    a.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      dropdownPanel?.classList.remove("show");
      dropdownBtn?.setAttribute("aria-expanded", "false");
    });
  });
}

// ====== Dropdown
if (dropdownBtn && dropdownPanel) {
  dropdownBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const show = dropdownPanel.classList.toggle("show");
    dropdownBtn.setAttribute("aria-expanded", String(show));
  });

  document.addEventListener("click", (e) => {
    // close when clicking outside
    if (!dropdownPanel.contains(e.target) && !dropdownBtn.contains(e.target)) {
      dropdownPanel.classList.remove("show");
      dropdownBtn.setAttribute("aria-expanded", "false");
    }
  });

  // close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      dropdownPanel.classList.remove("show");
      dropdownBtn.setAttribute("aria-expanded", "false");
    }
  });
}

// ====== Scroll to top visibility
window.addEventListener("scroll", () => {
  if (window.scrollY > 500) toTop.classList.add("show");
  else toTop.classList.remove("show");
});

toTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ====== Year
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ====== Lightbox (with validation)
const lightbox = $("#lightbox");
const lightboxImg = $("#lightboxImg");
const lightboxClose = $("#lightboxClose");

function isValidImageUrl(url) {
  try {
    const urlObj = new URL(url, window.location.origin);
    return urlObj.origin === window.location.origin || urlObj.protocol === 'https:' || urlObj.protocol === 'data:';
  } catch {
    return false;
  }
}

function openLightbox(src, alt) {
  if (!lightbox || !lightboxImg) return;
  if (!isValidImageUrl(src)) {
    console.warn("Invalid image URL attempted");
    return;
  }
  lightboxImg.src = src;
  lightboxImg.alt = alt || "Expanded preview";
  lightbox.classList.add("show");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  if (!lightbox || !lightboxImg) return;
  lightbox.classList.remove("show");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImg.src = "";
  document.body.style.overflow = "";
}


$$("[data-lightbox]").forEach((img) => {
  img.addEventListener("click", () => openLightbox(img.src, img.alt));
});

lightboxClose?.addEventListener("click", closeLightbox);
lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});

// ====== Security Helpers
function sanitizeInput(input) {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePhone(phone) {
  const phoneRegex = /^[\d\s()+-]{10,}$/;
  return phoneRegex.test(phone);
}

// ====== Contact form (demo)
const contactForm = $("#contactForm");
const formStatus = $("#formStatus");

contactForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(contactForm);
  const name = sanitizeInput((fd.get("name") || "").toString().trim());
  const email = (fd.get("email") || "").toString().trim();
  const phone = (fd.get("phone") || "").toString().trim();
  const message = sanitizeInput((fd.get("message") || "").toString().trim());

  if (!name || name.length < 2) {
    if (formStatus) formStatus.textContent = "Please enter a valid name.";
    return;
  }
  if (email && !validateEmail(email)) {
    if (formStatus) formStatus.textContent = "Please enter a valid email.";
    return;
  }
  if (phone && !validatePhone(phone)) {
    if (formStatus) formStatus.textContent = "Please enter a valid phone.";
    return;
  }

  if (formStatus) {
    formStatus.textContent = `Thanks ${name} — we received your request. We'll contact you shortly.`;
  }
  contactForm.reset();
});

// ====== Carousel (Specialized Sectors)
const track = $("#sectorTrack");
const prevBtn = $("#prevSector");
const nextBtn = $("#nextSector");

let sectorIndex = 0;

function sectorStep() {
  if (!track) return 0;
  const card = track.querySelector(".sector-card");
  if (!card) return 0;
  const cardW = card.getBoundingClientRect().width;
  return cardW + 12; // gap
}

function getMaxIndex() {
  if (!track) return 0;
  const viewport = $("#sectorViewport");
  if (!viewport) return 0;
  
  const cards = track.querySelectorAll(".sector-card").length;
  const step = sectorStep();
  const viewportWidth = viewport.getBoundingClientRect().width;
  const padding = 12;
  const totalWidth = (cards * step) - 12; // subtract gap from last card
  const maxScroll = Math.max(0, totalWidth - viewportWidth + padding);
  return Math.ceil(maxScroll / step);
}

function updateCarousel() {
  if (!track) return;
  const step = sectorStep();
  track.style.transform = `translateX(${-sectorIndex * step}px)`;
}

prevBtn?.addEventListener("click", () => {
  sectorIndex = Math.max(0, sectorIndex - 1);
  updateCarousel();
});

nextBtn?.addEventListener("click", () => {
  const maxIdx = getMaxIndex();
  sectorIndex = Math.min(maxIdx, sectorIndex + 1);
  updateCarousel();
});

window.addEventListener("resize", updateCarousel);

// ====== Dark mode with persistence (secure)
function setTheme(isDark) {
  try {
    document.body.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  } catch (e) {
    console.warn("localStorage unavailable");
    document.body.classList.toggle("dark", isDark);
  }
}

try {
  const saved = localStorage.getItem("theme");
  if (saved && (saved === "dark" || saved === "light")) {
    setTheme(saved === "dark");
  } else {
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(prefersDark);
  }
} catch (e) {
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(prefersDark);
}

themeToggle?.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark");
  setTheme(isDark);
});
