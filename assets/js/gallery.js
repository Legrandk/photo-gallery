const galleryRoot = document.querySelector("#gallery");
const filtersRoot = document.querySelector("#album-filters");
const countRoot = document.querySelector("#photo-count");
const emptyRoot = document.querySelector("#empty-state");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
let photographs = [];
let visiblePhotographs = [];
let activeIndex = 0;

document.querySelector("#year").textContent = new Date().getFullYear();

async function loadGallery() {
  try {
    const response = await fetch("data/gallery.json");
    if (!response.ok) throw new Error("Could not load gallery data");
    const data = await response.json();
    photographs = Array.isArray(data.photographs) ? data.photographs : [];
    renderFilters(data.albums || []);
    if (data.albums?.length) renderGallery(data.albums[0].id);
  } catch (error) {
    console.error(error);
    emptyRoot.querySelector("p").textContent = "THE GALLERY COULD NOT BE LOADED";
    emptyRoot.querySelector("span:last-child").textContent = "Please refresh the page in a moment.";
  }
}

function renderFilters(albums) {
  for (const [index, album] of albums.entries()) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button" + (index === 0 ? " is-active" : "");
    button.dataset.album = album.id;
    button.textContent = album.label;
    button.setAttribute("aria-pressed", String(index === 0));
    filtersRoot.append(button);
  }
  filtersRoot.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-album]");
    if (!button) return;
    filtersRoot.querySelectorAll("button").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    renderGallery(button.dataset.album);
  });
}

function renderGallery(albumId) {
  visiblePhotographs = photographs.filter((photo) => photo.album === albumId);
  galleryRoot.querySelectorAll(".photo-card").forEach((card) => card.remove());
  emptyRoot.hidden = visiblePhotographs.length > 0;
  countRoot.textContent = `${visiblePhotographs.length} PHOTOGRAPH${visiblePhotographs.length === 1 ? "" : "S"}`;

  visiblePhotographs.forEach((photo, index) => {
    const figure = document.createElement("figure");
    figure.className = "photo-card";
    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.alt || photo.title || "Photograph by Alexander Haundia";
    image.loading = index === 0 ? "eager" : "lazy";
    if (photo.album === "urban" && photo.placeholder) image.classList.add("monochrome-example");
    image.decoding = "async";
    const caption = document.createElement("figcaption");
    const title = document.createElement("span");
    title.textContent = photo.title || "Untitled";
    const location = document.createElement("span");
    location.textContent = photo.location || "";
    caption.append(title, location);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.setAttribute("aria-label", `View ${photo.title || "photograph"}`);
    trigger.append(image);
    trigger.addEventListener("click", () => openLightbox(index));
    if (Number.isInteger(photo.width) && Number.isInteger(photo.height)) {
      image.width = photo.width;
      image.height = photo.height;
    }
    figure.append(trigger, caption);
    galleryRoot.insertBefore(figure, emptyRoot);
  });
}

function openLightbox(index) {
  activeIndex = index;
  showLightboxPhoto();
  if (typeof lightbox.showModal === "function") lightbox.showModal();
}

function showLightboxPhoto() {
  const photo = visiblePhotographs[activeIndex];
  if (!photo) return;
  lightboxImage.src = photo.src;
  lightboxImage.classList.toggle("monochrome-example", photo.album === "urban" && Boolean(photo.placeholder));
  lightboxImage.alt = photo.alt || photo.title || "";
  lightboxCaption.textContent = [photo.title, photo.location].filter(Boolean).join(" · ");
}

function moveLightbox(direction) {
  if (!visiblePhotographs.length) return;
  activeIndex = (activeIndex + direction + visiblePhotographs.length) % visiblePhotographs.length;
  showLightboxPhoto();
}

document.querySelector("#lightbox-close").addEventListener("click", () => lightbox.close());
document.querySelector("#lightbox-prev").addEventListener("click", () => moveLightbox(-1));
document.querySelector("#lightbox-next").addEventListener("click", () => moveLightbox(1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
document.addEventListener("keydown", (event) => {
  if (!lightbox.open) return;
  if (event.key === "ArrowLeft") moveLightbox(-1);
  if (event.key === "ArrowRight") moveLightbox(1);
});

function updateNavigation() {
  const links = [...document.querySelectorAll(".main-nav .nav-link")];
  const sections = links.map(link => document.querySelector(link.hash));
  let current = 0;
  sections.forEach((section, index) => {
    if (section && section.getBoundingClientRect().top <= window.innerHeight * .35) current = index;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = links.length - 1;
  links.forEach((link, index) => {
    link.classList.toggle("is-active", index === current);
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();
loadGallery();
 document.querySelector("#contact-form").addEventListener("submit", event => {
  event.preventDefault();
  document.querySelector("#form-status").textContent = "Message not sent: delivery is not configured. Please contact me on Instagram.";
});
