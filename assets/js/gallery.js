const galleryRoot = document.querySelector("#gallery");
const filtersRoot = document.querySelector("#album-filters");
const emptyRoot = document.querySelector("#empty-state");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
let albums = [];
let photographs = [];
let visiblePhotographs = [];
let activeIndex = -1;
let activeAlbumTitle = "";
const viewerTitle = document.querySelector("#lightbox-title");

const copyrightStartYear = 2026;
const currentYear = new Date().getFullYear();
document.querySelector("#year").textContent = currentYear > copyrightStartYear
  ? `${copyrightStartYear}-${currentYear}`
  : String(copyrightStartYear);

async function loadGallery() {
  try {
    const url = new URL("https://res.cloudinary.com/ax3bapvh/raw/upload/gallery.json");
    url.searchParams.set("_c", Date.now().toString(36) + "-" + Math.random().toString(36).slice(2));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    let data;
    try {
      const response = await fetch(url.href, { cache: "no-store", credentials: "omit", signal: controller.signal });
      if (!response.ok) throw new Error("Could not load gallery data: " + response.status);
      data = await response.json();
    } finally {
      clearTimeout(timeout);
    }
    if (!Array.isArray(data?.albums) || !Array.isArray(data?.photographs)) throw new Error("Invalid gallery catalogue");
    const ids = new Set();
    for (const album of data.albums) {
      if (!album || typeof album.id !== "string" || !album.id || ids.has(album.id) || typeof album.label !== "string") throw new Error("Invalid album");
      ids.add(album.id);
    }
    for (const photo of data.photographs) {
      if (!photo || !ids.has(photo.album) || typeof photo.src !== "string" || new URL(photo.src).protocol !== "https:") throw new Error("Invalid photograph");
    }
    photographs = Array.isArray(data.photographs) ? data.photographs : [];
    albums = data.albums || [];
    renderFilters(albums);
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
const loadStatus = document.querySelector("#lightbox-status");
let loading = false;
let requestId = 0;
const preloaded = new Map();

function preparePhoto(photo) {
  if (preloaded.has(photo.src)) return preloaded.get(photo.src);
  const image = new Image();
  const promise = new Promise((resolve, reject) => {
    image.onload = async () => {
      try { if (image.decode) await image.decode(); resolve(image); }
      catch (error) { reject(error); }
    };
    image.onerror = reject;
    image.src = photo.src;
  });
  preloaded.set(photo.src, promise);
  promise.catch(() => { if (preloaded.get(photo.src) === promise) preloaded.delete(photo.src); });
  return promise;
}

function setLoading(value, message = "") {
  loading = value;
  loadStatus.hidden = !value && !message;
  loadStatus.classList.toggle("is-loading", value);
  loadStatus.textContent = value ? "Loading…" : message;
  lightboxImage.setAttribute("aria-busy", String(value));
  const atStart = activeIndex === -1;
  const atEnd = activeIndex === visiblePhotographs.length - 1;
  lightboxPrev.hidden = atStart;
  lightboxNext.hidden = atEnd;
  lightboxPrev.disabled = atStart;
  lightboxNext.disabled = atEnd;
  lightboxPrev.setAttribute("aria-disabled", String(value || atStart));
  lightboxNext.setAttribute("aria-disabled", String(value || atEnd));
}

function preloadNeighbours() {
  const neighbours = [activeIndex - 1, activeIndex, activeIndex + 1]
    .map(index => visiblePhotographs[index]).filter(Boolean);
  for (const key of preloaded.keys()) {
    if (!neighbours.some(photo => photo.src === key)) preloaded.delete(key);
  }
  for (const photo of neighbours) preparePhoto(photo).catch(() => {});
}

function renderGallery(albumId) {
  visiblePhotographs = photographs.filter(photo => photo.album === albumId);
  activeIndex = 0;
  galleryRoot.querySelector(".photo-card")?.remove();
  galleryRoot.querySelector(".collection-description")?.remove();
  galleryRoot.classList.remove("has-description");
  coverTrigger = null;
  emptyRoot.hidden = visiblePhotographs.length > 0;
  if (!visiblePhotographs.length) return;
  const album = albums.find(item => item.id === albumId);
  activeAlbumTitle = album?.label || "Collection";
  const photo = visiblePhotographs.find(item => item.src === album?.cover) || visiblePhotographs[0];
  if (typeof album?.description === "string" && album.description.trim()) {
    const description = document.createElement("div");
    description.className = "collection-description";
    const title = document.createElement("h3");
    title.className = "collection-title";
    title.textContent = album.label;
    const statement = document.createElement("p");
    statement.textContent = album.description;
    const explore = document.createElement("button");
    explore.type = "button";
    explore.className = "text-link collection-explore";
    explore.textContent = "EXPLORE THE SERIES";
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    explore.append(arrow);
    explore.setAttribute("aria-haspopup", "dialog");
    explore.addEventListener("click", openLightbox);
    description.append(title, statement, explore);
    galleryRoot.insertBefore(description, emptyRoot);
    galleryRoot.classList.add("has-description");
  }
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
  galleryRoot.insertBefore(figure, galleryRoot.querySelector(".collection-description") || emptyRoot);
  coverTrigger = trigger;
}

let viewerClosing = false;

function openLightbox(event) {
  if (!visiblePhotographs.length || lightbox.open) return;
  if (event?.currentTarget instanceof HTMLElement) coverTrigger = event.currentTarget;
  activeIndex = 0;
  lightboxImage.removeAttribute("src");
  lightboxImage.alt = "";
  lightbox.classList.remove("is-closing");
  lightbox.showModal();
  showViewerTitle();
  document.body.classList.add("viewer-open");
  lightboxClose.focus({ preventScroll: true });
}

function showViewerTitle() {
  activeIndex = -1;
  viewerTitle.textContent = activeAlbumTitle;
  viewerTitle.hidden = false;
  lightboxImage.hidden = true;
  setLoading(false);
  preloadNeighbours();
  if (document.activeElement === lightboxPrev) lightboxNext.focus({ preventScroll: true });
}

async function showLightboxPhoto(index) {
  const photo = visiblePhotographs[index];
  if (!photo || loading) return;
  const id = ++requestId;
  setLoading(true);
  try {
    const image = await preparePhoto(photo);
    if (id !== requestId || !lightbox.open || viewerClosing) return;
    lightboxImage.src = image.src;
    lightboxImage.alt = photo.alt || photo.title || "Photograph";
    viewerTitle.hidden = true;
    lightboxImage.hidden = false;
    activeIndex = index;
    setLoading(false);
    preloadNeighbours();
    if (document.activeElement === lightboxPrev && lightboxPrev.disabled) (lightboxNext.disabled ? lightboxClose : lightboxNext).focus({ preventScroll: true });
    if (document.activeElement === lightboxNext && lightboxNext.disabled) (lightboxPrev.disabled ? lightboxClose : lightboxPrev).focus({ preventScroll: true });
  } catch (error) {
    if (id !== requestId || !lightbox.open) return;
    setLoading(false, "Image could not be loaded. Please try again.");
  }
}

function moveLightbox(direction) {
  if (loading || viewerClosing || !lightbox.open) return;
  const next = activeIndex + direction;
  if (next < -1 || next >= visiblePhotographs.length) return;
  if (next === -1) showViewerTitle();
  else showLightboxPhoto(next);
}

function closeLightbox() {
  if (!lightbox.open || viewerClosing) return;
  viewerClosing = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    lightbox.close();
    return;
  }
  lightbox.classList.add("is-closing");
  const finish = () => {
    if (lightbox.open && viewerClosing) lightbox.close();
  };
  window.setTimeout(finish, 500);
}

lightbox.addEventListener("cancel", event => {
  event.preventDefault();
  closeLightbox();
});
lightbox.addEventListener("close", () => {
  viewerClosing = false;
  lightbox.classList.remove("is-closing");
  requestId++;
  preloaded.clear();
  setLoading(false);
  document.body.classList.remove("viewer-open");
  activeIndex = -1;
  coverTrigger?.focus({ preventScroll: true });
});
lightboxClose.addEventListener("click", closeLightbox);
lightboxPrev.addEventListener("click", () => moveLightbox(-1));
lightboxNext.addEventListener("click", () => moveLightbox(1));
lightbox.addEventListener("click", event => {
  if (event.target !== lightbox) return;
  const rect = lightbox.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeLightbox();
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
const contactDialog = document.querySelector("#contact-dialog");
const contactOverlay = document.querySelector("#contact-overlay");
const contactPage = document.querySelector(".page-frame");
const contactTitle = document.querySelector("#contact-dialog-title");
const contactStatus = document.querySelector("#contact-dialog-status");
const captchaHost = document.querySelector("#contact-captcha");
const retryButton = document.querySelector("#contact-retry");
const dismissButton = document.querySelector("#contact-dismiss");
const spinner = contactDialog.querySelector(".contact-spinner");
let contactState = "idle", contactClosing = false, attempt = 0, widgetId = null, captchaReady;

function loadCaptcha() {
  if (!captchaReady) {
    captchaReady = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const timeout = setTimeout(fail, 20000);
      function fail() {
        clearTimeout(timeout);
        script.remove();
        captchaReady = undefined;
        reject(new Error("Security check unavailable"));
      }
      window.portfolioCaptchaReady = () => { clearTimeout(timeout); resolve(window.hcaptcha); };
      script.src = "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=portfolioCaptchaReady";
      script.async = true;
      script.onerror = fail;
      document.head.append(script);
    });
  }
  return captchaReady;
}
function setContactState(state, message) {
  contactState = state;
  contactTitle.textContent = ({ loading: "Security check.", verify: "Security check.", sending: "Sending your message…", success: "Thank you.", error: "Something went wrong." })[state];
  contactStatus.textContent = message;
  captchaHost.hidden = state !== "verify";
  spinner.hidden = state !== "loading" && state !== "sending";
  retryButton.hidden = state !== "error";
  dismissButton.hidden = state === "sending";
  dismissButton.textContent = state === "success" || state === "error" ? "Close" : "Cancel";
  contactDialog.setAttribute("aria-busy", String(state === "sending"));
  if (state === "success") dismissButton.focus();
  if (state === "error") retryButton.focus();
}
function clearCaptcha() {
  if (widgetId !== null) {
    try { window.hcaptcha.remove(widgetId); } catch (_) {}
    widgetId = null;
  }
  captchaHost.replaceChildren();
}
async function beginVerification() {
  const id = ++attempt;
  clearCaptcha();
  setContactState("loading", "Loading the security check…");
  try {
    const api = await loadCaptcha();
    if (id !== attempt || contactClosing || contactOverlay.hidden) return;
    setContactState("verify", "Please complete the security check to send your message.");
    widgetId = api.render(captchaHost, {
      sitekey: "50b2fe65-b00b-4b9e-ad62-3ba471098be2",
      size: "compact",
      callback: token => { if (id === attempt) sendContact(token); },
      "error-callback": () => { if (id === attempt && contactState === "verify") setContactState("error", "The security check failed. Please try again."); },
      "expired-callback": () => { if (id === attempt && contactState === "verify") setContactState("error", "The security check expired. Please try again."); }
    });
  } catch (_) {
    if (id === attempt && !contactClosing) setContactState("error", "The security check is unavailable. Please try again.");
  }
}
async function sendContact(token) {
  if (contactState !== "verify" || contactClosing || !token) return;
  setContactState("sending", "Please wait a moment.");
  const data = new FormData(contactForm);
  data.set("h-captcha-response", token);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(contactForm.action, { method: "POST", headers: { Accept: "application/json" }, body: data, credentials: "omit", signal: controller.signal });
    const result = await response.json();
    if (response.ok && result.success === true) {
      contactForm.reset();
      setContactState("success", "Your message has been sent successfully.");
    } else {
      setContactState("error", response.status === 429 ? "Too many requests. Please try again later." : "Your message could not be sent. Please try again.");
    }
  } catch (_) {
    setContactState("error", "Delivery could not be confirmed. Retrying may send a duplicate message.");
  } finally {
    clearTimeout(timeout);
    clearCaptcha();
  }
}
function closeContact() {
  if (!!contactOverlay.hidden || contactClosing || contactState === "sending") return;
  contactClosing = true;
  ++attempt;
  clearCaptcha();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finishContactClose();
  else {
    contactOverlay.classList.add("is-closing");
    setTimeout(() => finishContactClose(), 500);
  }
}
contactForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!contactOverlay.hidden || contactClosing) return;
  const data = new FormData(contactForm);
  if (data.has("botcheck") || !String(data.get("name") || "").trim() || !String(data.get("message") || "").trim()) {
    formStatus.textContent = "Please check your name and message.";
    return;
  }
  formStatus.textContent = "";
  contactOverlay.hidden = false;
  contactPage.inert = true;
  document.body.classList.add("privacy-open");
  submitButton.disabled = true;
  beginVerification();
  contactTitle.focus();
});
retryButton.addEventListener("click", beginVerification);
dismissButton.addEventListener("click", closeContact);
document.addEventListener("keydown", event => {
  if (!contactOverlay.hidden && event.key === "Escape" && contactOverlay.contains(document.activeElement)) { event.preventDefault(); closeContact(); }
});
contactOverlay.addEventListener("click", event => { if (event.target === contactOverlay) closeContact(); });
function finishContactClose() {
  contactOverlay.hidden = true;
  contactPage.inert = false;
  ++attempt;
  clearCaptcha();
  contactClosing = false;
  contactState = "idle";
  contactOverlay.classList.remove("is-closing");
  document.body.classList.remove("privacy-open");
  submitButton.disabled = false;
  submitButton.focus({ preventScroll: true });
}

const privacyDialog = document.querySelector("#privacy-dialog");
const privacyTrigger = document.querySelector("#privacy-trigger");
let privacyClosing = false;
let privacyContact = false;
privacyTrigger.addEventListener("click", () => {
  privacyContact = false;
  privacyDialog.showModal();
  document.body.classList.add("privacy-open");
});
function closePrivacy() {
  if (!privacyDialog.open || privacyClosing) return;
  privacyClosing = true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    privacyDialog.close();
  } else {
    privacyDialog.classList.add("is-closing");
    window.setTimeout(() => privacyDialog.close(), 500);
  }
}
privacyDialog.querySelector(".privacy-close").addEventListener("click", closePrivacy);
privacyDialog.addEventListener("cancel", event => { event.preventDefault(); closePrivacy(); });
privacyDialog.addEventListener("click", event => {
  if (event.target !== privacyDialog) return;
  const r = privacyDialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closePrivacy();
});
privacyDialog.querySelector("[data-privacy-contact]").addEventListener("click", event => {
  event.preventDefault();
  privacyContact = true;
  closePrivacy();
});
privacyDialog.addEventListener("close", () => {
  privacyClosing = false;
  privacyDialog.classList.remove("is-closing");
  document.body.classList.remove("privacy-open");
  if (privacyContact) {
    document.querySelector("#contacts").scrollIntoView();
    contactForm.querySelector('[name="name"]').focus({ preventScroll: true });
  } else privacyTrigger.focus({ preventScroll: true });
});
