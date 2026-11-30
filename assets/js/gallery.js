const galleryRoot = document.querySelector("#gallery");
const filtersRoot = document.querySelector("#album-filters");
const emptyRoot = document.querySelector("#empty-state");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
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

const lightboxPrev = document.querySelector("#lightbox-prev");
const lightboxNext = document.querySelector("#lightbox-next");
const lightboxClose = document.querySelector("#lightbox-close");
let coverTrigger = null;

function renderGallery(albumId) {
  visiblePhotographs = photographs.filter(photo => photo.album === albumId);
  activeIndex = 0;
  galleryRoot.querySelector(".photo-card")?.remove();
  coverTrigger = null;
  emptyRoot.hidden = visiblePhotographs.length > 0;
  if (!visiblePhotographs.length) return;
  const photo = visiblePhotographs[0];
  const figure = document.createElement("figure");
  figure.className = "photo-card";
  const image = document.createElement("img");
  image.alt = photo.alt || photo.title || "Photograph by Alexander Haundia";
  image.decoding = "async";
  if (Number.isInteger(photo.width) && Number.isInteger(photo.height)) {
    image.width = photo.width;
    image.height = photo.height;
  }
  image.src = photo.src;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.setAttribute("aria-label", "Open " + (filtersRoot.querySelector(".is-active")?.textContent || "photography") + " collection");
  trigger.setAttribute("aria-haspopup", "dialog");
  const coverArt = document.createElement("span");
  coverArt.className = "cover-art";
  coverArt.append(image);
  trigger.append(coverArt);
  trigger.addEventListener("click", openLightbox);
  figure.append(trigger);
  galleryRoot.insertBefore(figure, emptyRoot);
  coverTrigger = trigger;
}

function openLightbox() {
  if (!visiblePhotographs.length || lightbox.open) return;
  activeIndex = 0;
  showLightboxPhoto();
  lightbox.showModal();
  document.body.classList.add("viewer-open");
  lightboxClose.focus({ preventScroll: true });
}

function showLightboxPhoto() {
  const photo = visiblePhotographs[activeIndex];
  if (!photo) return;
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt || photo.title || "Photograph";
  lightboxPrev.disabled = activeIndex === 0;
  lightboxNext.disabled = activeIndex === visiblePhotographs.length - 1;
  if (document.activeElement === lightboxPrev && lightboxPrev.disabled) (lightboxNext.disabled ? lightboxClose : lightboxNext).focus({ preventScroll: true });
  if (document.activeElement === lightboxNext && lightboxNext.disabled) (lightboxPrev.disabled ? lightboxClose : lightboxPrev).focus({ preventScroll: true });
}

function moveLightbox(direction) {
  const next = activeIndex + direction;
  if (next < 0 || next >= visiblePhotographs.length) return;
  activeIndex = next;
  showLightboxPhoto();
}

lightbox.addEventListener("close", () => {
  document.body.classList.remove("viewer-open");
  activeIndex = 0;
  coverTrigger?.focus({ preventScroll: true });
});
lightboxClose.addEventListener("click", () => lightbox.close());
lightboxPrev.addEventListener("click", () => moveLightbox(-1));
lightboxNext.addEventListener("click", () => moveLightbox(1));
lightbox.addEventListener("click", event => {
  if (event.target !== lightbox) return;
  const rect = lightbox.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) lightbox.close();
});
lightbox.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    moveLightbox(event.key === "ArrowLeft" ? -1 : 1);
  }
});

let touchStart = null;
lightbox.querySelector("figure").addEventListener("touchstart", event => {
  touchStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
}, { passive: true });
lightbox.querySelector("figure").addEventListener("touchend", event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.x;
  const dy = event.changedTouches[0].clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.4) moveLightbox(dx < 0 ? 1 : -1);
}, { passive: true });
lightbox.querySelector("figure").addEventListener("touchcancel", () => { touchStart = null; });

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
const messageInput = contactForm.querySelector('textarea[name="message"]');
const captchaField = contactForm.querySelector(".captcha-field");
function revealCaptcha() {
  captchaField.hidden = false;
}
function revealCaptchaForMessage() {
  if (messageInput.value.trim()) revealCaptcha();
}
messageInput.addEventListener("input", revealCaptchaForMessage);
messageInput.addEventListener("change", revealCaptchaForMessage);
window.addEventListener("pageshow", revealCaptchaForMessage);
revealCaptchaForMessage();
let sending = false;
contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (sending) return;
  const data = new FormData(contactForm);
  if (!String(data.get("h-captcha-response") || "").trim()) {
    revealCaptcha();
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
      captchaField.hidden = true;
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
