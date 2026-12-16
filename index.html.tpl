<!doctype html>
<html lang="__SEO_LANGUAGE__">
<head>
  <link rel="icon" href="/favicon.ico" type="image/x-icon">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#e1dfdc">
  <!-- SEO_HEAD -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Playfair+Display:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css?v=22">
  <script src="assets/js/gallery.js?v=17" defer></script>
</head>
<body id="top">
  <div class="page-frame">
    <header class="site-header">
      <a class="monogram" href="#top" aria-label="Alexander Haundia home">AH</a>
      <nav class="main-nav" aria-label="Main navigation">
        <a class="nav-link is-active" aria-current="location" href="#portfolio">Portfolio</a>
        <a class="nav-link" href="#about">About</a>
        <a class="nav-link" href="#contacts">Contact</a>
      </nav>
    </header>

    <main>
      <div class="portfolio-masthead">
        <h1 id="page-title">Alexander Haundia.</h1>
        <p class="eyebrow">PHOTOGRAPHER · VISUAL STORIES</p>
      </div>

      <section class="portfolio-section" id="portfolio" aria-labelledby="portfolio-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">PHOTOGRAPHIC COLLECTIONS</p>
            <h2 id="portfolio-title">Selected <em>work.</em></h2>
          </div>
        </div>

        <nav class="filters" aria-label="Filter photographs">
          <div class="filter-list" id="album-filters">
            
          </div>
        </nav>

        <section class="gallery" id="gallery" aria-label="Collection cover">
          <div class="empty-state" id="empty-state">
            <span class="empty-mark" aria-hidden="true">＋</span>
            <p>THE COLLECTION IS TAKING SHAPE</p>
            <span>Photographs will appear here soon.</span>
          </div>
        </section>
      </section>

      <section class="about-hero" id="about" aria-labelledby="about-title">
        <div class="about-copy">
          <h2 id="about-title">About.</h2>
          <div class="bio-copy">
            <p>Based in the Basque Country, my photographic work explores the relationship between everyday objects, their surroundings and the unexpected.</p>
            <p>I am drawn to the ambiguity of ordinary things and the subtle tension between reality and imagination.</p>
            <p>Working primarily in digital, I explore both colour and black and white, embracing imperfection as part of the creative process.</p>
          </div>
        </div>

        <figure class="about-portrait">
          <img src="https://res.cloudinary.com/ax3bapvh/image/upload/v1796076297/about.jpg" alt="Portrait of Alexander Haundia" loading="lazy" decoding="async">
        </figure>
      </section>
    </main>

    <footer class="site-footer" id="contacts">
      <div>
        <p class="eyebrow">GET IN TOUCH</p>
        <h2>Let's <em>connect.</em></h2>
        <p class="contact-note">__SEO_CONTACT__</p>
        <a class="instagram-link" href="https://instagram.com/alexander_haundia" target="_blank" rel="noopener noreferrer" aria-label="Instagram — Alexander Haundia (opens in a new tab)">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <rect x="3" y="3" width="18" height="18" rx="5"/>
            <circle cx="12" cy="12" r="4"/>
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
          </svg>
          <span class="instagram-handle">@alexander_haundia</span>
          <svg class="instagram-external" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M7 17 17 7M7 7h10v10"/>
          </svg>
        </a>
        <form class="contact-form" id="contact-form" action="https://api.web3forms.com/submit" method="POST">
          <input type="hidden" name="access_key" value="301ff244-ab64-463a-ad69-6b142c9007be">
          <input type="hidden" name="subject" value="Alexander Haundia — Portfolio enquiry">
          <input type="checkbox" name="botcheck" hidden tabindex="-1" autocomplete="off">
          <label>Name<input name="name" autocomplete="name" maxlength="120" required></label>
          <label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
          <label class="message-field">Message<textarea name="message" rows="5" maxlength="5000" required></textarea></label>
          <div class="contact-actions">
            <button type="submit" class="submit-button">Send message</button>

          </div>
          <p class="contact-privacy">Form submissions are processed by <a href="https://web3forms.com/privacy" target="_blank" rel="noopener noreferrer">Web3Forms</a>.</p>
          <p id="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
      <div class="footer-bottom">
        <span>ALL PHOTOGRAPHS © <span id="year">2026</span> ALEXANDER HAUNDIA</span>
        <button class="privacy-trigger" id="privacy-trigger" type="button" aria-haspopup="dialog">PRIVACY POLICY</button>
        <a href="#top">BACK TO TOP ↑</a>
      </div>
    </footer>
  </div>

  <dialog class="lightbox" id="lightbox" aria-label="Collection viewer">
    <button class="lightbox-close" id="lightbox-close" type="button" aria-label="Close collection" autofocus>×</button>
    <button class="lightbox-arrow lightbox-prev" id="lightbox-prev" type="button" aria-label="Previous page">←</button>
    <figure>
      <h2 id="lightbox-title" class="lightbox-title" hidden></h2>
      <img id="lightbox-image" alt="" hidden>
      <span id="lightbox-status" class="lightbox-status" role="status" hidden></span>
    </figure>
    <button class="lightbox-arrow lightbox-next" id="lightbox-next" type="button" aria-label="Next page">→</button>
  </dialog>
  <dialog class="privacy-dialog" id="privacy-dialog" aria-labelledby="privacy-title">
    <button class="privacy-close" type="button" aria-label="Close privacy policy" autofocus>×</button>
    <div class="privacy-content">
      <h2 id="privacy-title">Privacy Policy</h2>
<p>This photography portfolio is operated by Alexander Haundia.</p>
<h3>Contact enquiries</h3>
<p>If you use the contact form, your name, email address and message are processed to respond to your enquiry. Submissions are handled by <a href="https://web3forms.com/privacy">Web3Forms</a>. The form uses <a href="https://www.hcaptcha.com/privacy">hCaptcha</a> to prevent abuse when you attempt to submit it.</p>
<h3>External services</h3>
<p>The website is hosted on GitHub Pages, photographs are served by Cloudinary, and fonts are currently served by Google Fonts. These services may receive technical connection information such as your IP address. Instagram is an external link.</p>
<h3>Privacy enquiries</h3>
<p>You can contact the portfolio operator through the <a href="#contacts" data-privacy-contact>contact form</a> to ask about your personal data or exercise applicable data protection rights.</p>

    </div>
  </dialog>
  <div class="contact-overlay" id="contact-overlay" hidden>
  <div class="privacy-dialog contact-dialog" id="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-dialog-title">
    <div class="privacy-content contact-dialog-content">
      <h2 id="contact-dialog-title" tabindex="-1">Security check.</h2>
      <p id="contact-dialog-status" role="status" aria-live="polite"></p>
      <div id="contact-captcha"></div>
      <div class="contact-spinner" hidden aria-hidden="true"></div>
      <div class="contact-dialog-actions">
        <button class="submit-button" id="contact-retry" type="button" hidden>Retry</button>
        <button class="submit-button" id="contact-dismiss" type="button">Cancel</button>
      </div>
    </div>
  </div>
  </div>
</body>
</html>
