/* SEVENTEEN YEARS OF US — vanilla JavaScript */
(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // Hide the intro loader after the page has had a moment to render.
  const loader = $(".loader");
  window.addEventListener("load", () => {
    window.setTimeout(() => loader?.classList.add("is-hidden"), 450);
  });

  // Mobile navigation.
  const menuToggle = $(".menu-toggle");
  const nav = $("#main-nav");
  const closeMenu = () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
    nav?.classList.remove("open");
    document.body.classList.remove("menu-open");
  };
  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    nav?.classList.toggle("open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
  });
  $$("#main-nav a").forEach(link => link.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => { if (window.innerWidth > 680) closeMenu(); });

  // Scroll reveals; fallback shows content if IntersectionObserver is unavailable.
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Count-up effect for the 17-year milestone.
  const countElement = $('[data-count="17"]');
  if (countElement && "IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      const start = performance.now();
      const duration = 1100;
      const tick = now => {
        const progress = Math.min((now - start) / duration, 1);
        countElement.textContent = String(Math.round(17 * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObserver.disconnect();
    }, { threshold: 0.6 });
    countObserver.observe(countElement);
  }

  // Live time since the wedding date. On the anniversary, it reads 17 years.
  const weddingDate = new Date(2009, 11, 18, 0, 0, 0);
  const anniversaryDate = new Date(2026, 11, 18, 0, 0, 0);
  const yearsEl = $("#years-count"), daysEl = $("#days-count"), hoursEl = $("#hours-count");
  const counterNote = $("#counter-note");
  const pad = value => String(value).padStart(2, "0");
  function updateAnniversaryClock() {
    const now = new Date();
    let years = now.getFullYear() - weddingDate.getFullYear();
    const thisYearAnniversary = new Date(now.getFullYear(), 11, 18);
    if (now < thisYearAnniversary) years--;
    years = Math.max(0, years);
    const lastAnniversary = new Date(weddingDate.getFullYear() + years, 11, 18);
    const nextAnniversary = new Date(lastAnniversary.getFullYear() + 1, 11, 18);
    const elapsed = Math.max(0, now - lastAnniversary);
    const days = Math.floor(elapsed / 86400000);
    const hours = Math.floor((elapsed % 86400000) / 3600000);
    yearsEl.textContent = String(years);
    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    if (now >= anniversaryDate) {
      counterNote.textContent = "17 wonderful years — and the next chapter has begun.";
    } else {
      counterNote.textContent = "Counting down to 17 wonderful years together.";
    }
  }
  updateAnniversaryClock();
  window.setInterval(updateAnniversaryClock, 60000);

  // Optional music. Browsers only allow playback after a visitor's action.
  const music = $("#background-music");
  const musicButton = $("#music-toggle");
  const musicLabel = $(".music-label", musicButton);
  musicButton?.addEventListener("click", async () => {
    if (!music) return;
    if (music.paused) {
      try {
        await music.play();
        musicButton.setAttribute("aria-pressed", "true");
        musicLabel.textContent = "Pause our song";
      } catch (error) {
        musicLabel.textContent = "Add our-song.mp3";
        console.warn("Music could not play. Check assets/music/our-song.mp3.", error);
      }
    } else {
      music.pause();
      musicButton.setAttribute("aria-pressed", "false");
      musicLabel.textContent = "Play our song";
    }
  });
  music?.addEventListener("ended", () => {
    musicButton?.setAttribute("aria-pressed", "false");
    if (musicLabel) musicLabel.textContent = "Play our song";
  });

  // Gallery lightbox with arrow keys, Escape, and previous/next controls.
  const galleryItems = $$(".gallery-item");
  const lightbox = $("#lightbox");
  const lightboxImage = $(".lightbox-image", lightbox);
  const lightboxCaption = $(".lightbox-caption", lightbox);
  const lightboxCount = $(".lightbox-count", lightbox);
  const closeButton = $(".lightbox-close", lightbox);
  let activeIndex = 0;
  let previousFocus = null;

  const getItemData = index => {
    const item = galleryItems[index];
    const image = $("img", item);
    return {
      src: image.getAttribute("src"),
      alt: image.getAttribute("alt") || "Family photograph",
      caption: item.dataset.caption || item.innerText.trim()
    };
  };
  function showImage(index) {
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    const data = getItemData(activeIndex);
    lightboxImage.src = data.src;
    lightboxImage.alt = data.alt;
    lightboxCaption.textContent = data.caption;
    lightboxCount.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
  }
  function openLightbox(index) {
    previousFocus = document.activeElement;
    showImage(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    closeButton.focus();
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    previousFocus?.focus();
  }
  galleryItems.forEach((item, index) => item.addEventListener("click", () => openLightbox(index)));
  closeButton.addEventListener("click", closeLightbox);
  $(".lightbox-prev", lightbox).addEventListener("click", () => showImage(activeIndex - 1));
  $(".lightbox-next", lightbox).addEventListener("click", () => showImage(activeIndex + 1));
  lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", event => {
    if (!lightbox.classList.contains("open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showImage(activeIndex - 1);
    if (event.key === "ArrowRight") showImage(activeIndex + 1);
  });

  // Back-to-top control.
  const topButton = $(".back-to-top");
  const toggleTopButton = () => topButton.classList.toggle("visible", window.scrollY > 550);
  window.addEventListener("scroll", toggleTopButton, { passive: true });
  toggleTopButton();
  topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();
