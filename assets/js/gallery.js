const galleryRoot = document.querySelector("#gallery");
const filtersRoot = document.querySelector("#album-filters");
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

const galleryControls = document.querySelector("#gallery-controls");
const galleryPosition = document.querySelector("#gallery-position");
const galleryPrev = document.querySelector("#gallery-prev");
const galleryNext = document.querySelector("#gallery-next");

function renderGallery(albumId) {
  visiblePhotographs = photographs.filter(photo => photo.album === albumId);
  activeIndex = 0;
  renderCurrentPhoto();
}

function renderCurrentPhoto() {
  const previousCard = galleryRoot.querySelector(".photo-card");
  const hadPhotoFocus = previousCard?.contains(document.activeElement);
  previousCard?.remove();
  const total = visiblePhotographs.length;
  emptyRoot.hidden = total > 0;
  galleryControls.hidden = total === 0;
  galleryPrev.disabled = activeIndex <= 0;
  galleryNext.disabled = activeIndex >= total - 1;
  if (document.activeElement === galleryPrev && galleryPrev.disabled) galleryNext.disabled ? galleryRoot.focus({ preventScroll: true }) : galleryNext.focus({ preventScroll: true });
  if (document.activeElement === galleryNext && galleryNext.disabled) galleryPrev.disabled ? galleryRoot.focus({ preventScroll: true }) : galleryPrev.focus({ preventScroll: true });
  galleryPosition.textContent = total ? (visiblePhotographs[activeIndex].title || "Photograph") : "No photographs";
  if (!total) return;

  const photo = visiblePhotographs[activeIndex];
  const figure = document.createElement("figure");
  figure.className = "photo-card";
  const image = document.createElement("img");
  image.alt = photo.alt || photo.title || "Photograph by Alexander Haundia";
  image.decoding = "async";
  if (photo.album === "urban" && photo.placeholder) image.classList.add("monochrome-example");
  if (Number.isInteger(photo.width) && Number.isInteger(photo.height)) {
    image.width = photo.width;
    image.height = photo.height;
  }
  image.src = photo.src;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.setAttribute("aria-label", `View ${photo.title || "photograph"}`);
  trigger.append(image);
  trigger.addEventListener("click", () => openLightbox(activeIndex));
  const caption = document.createElement("figcaption");
  const title = document.createElement("span");
  title.textContent = photo.title || "Untitled";
  const location = document.createElement("span");
  location.textContent = photo.location || "";
  caption.append(title, location);
  figure.append(trigger, caption);
  galleryRoot.insertBefore(figure, emptyRoot);
  if (hadPhotoFocus) trigger.focus({ preventScroll: true });
}

function moveGallery(direction) {
  const next = activeIndex + direction;
  if (next < 0 || next >= visiblePhotographs.length) return;
  activeIndex = next;
  renderCurrentPhoto();
}

galleryPrev.addEventListener("click", () => moveGallery(-1));
galleryNext.addEventListener("click", () => moveGallery(1));
galleryRoot.addEventListener("keydown", event => {
  if (lightbox.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    moveGallery(event.key === "ArrowLeft" ? -1 : 1);
  }
});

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
  document.querySelector("#lightbox-prev").disabled = activeIndex === 0;
  document.querySelector("#lightbox-next").disabled = activeIndex === visiblePhotographs.length - 1;
}

function moveLightbox(direction) {
  if (!visiblePhotographs.length) return;
  const next = activeIndex + direction;
  if (next < 0 || next >= visiblePhotographs.length) return;
  activeIndex = next;
  showLightboxPhoto();
}

lightbox.addEventListener("close", () => {
  renderCurrentPhoto();
  galleryRoot.querySelector(".photo-card button")?.focus({ preventScroll: true });
});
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
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const submitButton = contactForm.querySelector('button[type="submit"]');
let sending = false;
contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (sending) return;
  const data = new FormData(contactForm);
  if (!String(data.get("h-captcha-response") || "").trim()) {
    formStatus.textContent = "Please complete the security check before sending.";
    return;
  }
  if (data.has("botcheck")) {
    formStatus.textContent = "Unable to submit. Please try again.";
    return;
  }
  if (!String(data.get("name") || "").trim() || !String(data.get("message") || "").trim()) {
    formStatus.textContent = "Please enter your name and message.";
    return;
  }
  sending = true;
  submitButton.disabled = true;
  submitButton.textContent = "Sending…";
  formStatus.textContent = "";
  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
      credentials: "omit"
    });
    const result = await response.json();
    if (response.ok && result.success === true) {
      formStatus.textContent = "Thank you. Your message has been sent.";
      contactForm.reset();
    } else {
      formStatus.textContent = response.status === 429
        ? "Too many requests. Please try again later."
        : "Your message could not be sent. Please try again or contact me on Instagram.";
    }
  } catch (error) {
    formStatus.textContent = "Delivery could not be confirmed. Please check your connection or contact me on Instagram.";
  } finally {
    try { window.hcaptcha?.reset(); } catch (_) {}
    sending = false;
    submitButton.disabled = false;
    submitButton.textContent = "Send message";
  }
});
