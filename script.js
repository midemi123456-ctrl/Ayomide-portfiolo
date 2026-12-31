/* ==========================================================================
   AYOMIDE — PORTFOLIO CONFIGURATION & INTERACTIONS
   Update the values inside PORTFOLIO_CONFIG below whenever your real portrait,
   live URLs, or personal contact details are ready. No placeholder links or
   invented contact details are used.
   ========================================================================== */

const PORTFOLIO_CONFIG = {
  portraitPath: "assets/ayomide-portrait.jpg",

  // Add live URLs only when ready (leave empty string "" while pending)
  liveUrls: {
    "nicky-store": "https://midemi123456-ctrl.github.io/Nicky-store-LTD/",
    "kudzez-farm": "",
    "weather-checker": ""
  },

  // Add your real contact details when ready (leave empty string "" while pending)
  contact: {
    email: "",
    phone: "",
    whatsapp: "",
    location: ""
  },

  // Add real professional profile URLs when ready (only non-empty links render)
  social: {
    github: "",
    linkedin: "",
    x: "",
    instagram: ""
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Dynamic footer year
  const yearEl = $("#currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Toast helper
  const toastEl = $("#toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3200);
  }

  // --------------------------------------------------------------------------
  // 1. Portrait Handling (Uses real photo when present, clean monogram otherwise)
  // --------------------------------------------------------------------------
  const portraitImg = $("#heroPortrait");
  const portraitFallback = $("#portraitFallback");

  if (portraitImg && portraitFallback && PORTFOLIO_CONFIG.portraitPath) {
    const tester = new Image();
    tester.onload = () => {
      portraitImg.src = PORTFOLIO_CONFIG.portraitPath;
      portraitImg.hidden = false;
      portraitFallback.hidden = true;
    };
    tester.onerror = () => {
      portraitImg.hidden = true;
      portraitFallback.hidden = false;
    };
    tester.src = PORTFOLIO_CONFIG.portraitPath;
  }

  // --------------------------------------------------------------------------
  // 2. Hydrate Live URLs & Contact Cards from PORTFOLIO_CONFIG
  // --------------------------------------------------------------------------
  function hydrateLiveUrls() {
    Object.entries(PORTFOLIO_CONFIG.liveUrls).forEach(([projectId, url]) => {
      const cleanUrl = (url || "").trim();
      const card = $(`[data-project-id="${projectId}"]`);
      if (!card || !cleanUrl) return;

      // Update screenshot lightbox buttons inside this card
      $$("[data-lightbox-url]", card).forEach((btn) => {
        btn.setAttribute("data-lightbox-url", cleanUrl);
      });

      // Update browser bar label
      const barUrl = $(".browser-url", card);
      if (barUrl) {
        barUrl.textContent = cleanUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "");
      }

      // Convert pending button into working external link if needed
      const trigger = $(`[data-project-live="${projectId}"]`, card);
      if (trigger && trigger.tagName === "BUTTON") {
        const anchor = document.createElement("a");
        anchor.href = cleanUrl;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.className = "btn btn-gold";
        anchor.setAttribute("data-project-live", projectId);
        anchor.innerHTML = `
          <span>View Live Project</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 17 17 7"></path>
            <path d="M7 7h10v10"></path>
          </svg>
        `;
        trigger.replaceWith(anchor);
      } else if (trigger && trigger.tagName === "A") {
        trigger.href = cleanUrl;
      }
    });
  }

  // Clipboard helper with fallback for file:// / older browsers
  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }
      showToast(successMsg);
      return true;
    } catch {
      showToast("Copy unavailable — please select and copy manually.");
      return false;
    }
  }

  function hydrateContactDetails() {
    const { email, phone, whatsapp, location } = PORTFOLIO_CONFIG.contact;
    const cleanEmail = (email || "").trim();
    const cleanPhone = (phone || "").trim();
    const cleanWa = (whatsapp || "").replace(/[^\d]/g, "");
    const cleanLoc = (location || "").trim();

    // Direct Email card, quick action & copy button
    const emailVal = $("#contactEmailValue");
    const copyEmailBtn = $("#copyEmailBtn");
    const directEmailBtn = $("#directEmailBtn");
    const submitBtnLabel = $("#submitBtnLabel");

    if (cleanEmail) {
      if (emailVal) {
        const link = document.createElement("a");
        link.href = `mailto:${cleanEmail}`;
        link.textContent = cleanEmail;
        emailVal.textContent = "";
        emailVal.appendChild(link);
      }
      if (copyEmailBtn) {
        copyEmailBtn.hidden = false;
        copyEmailBtn.addEventListener("click", () => {
          copyText(cleanEmail, "Email address copied to clipboard.");
        });
      }
      if (directEmailBtn) {
        directEmailBtn.href = `mailto:${cleanEmail}?subject=${encodeURIComponent("Portfolio Inquiry — Ayomide")}`;
        directEmailBtn.hidden = false;
      }
      if (submitBtnLabel) {
        submitBtnLabel.textContent = "Open Email Draft";
      }
      const formNote = $("#formConfigNote");
      if (formNote) {
        formNote.textContent = "Submitting this form opens a pre-filled email draft directly to Ayomide.";
      }
    }

    // Phone & WhatsApp
    const phoneVal = $("#contactPhoneValue");
    if (phoneVal && cleanPhone) {
      const telHref = cleanPhone.replace(/[^\d+]/g, "");
      const link = document.createElement("a");
      link.href = `tel:${telHref}`;
      link.textContent = cleanPhone;
      phoneVal.textContent = "";
      phoneVal.appendChild(link);
    }

    const waBtn = $("#directWhatsappBtn");
    if (waBtn && cleanWa) {
      waBtn.href = `https://wa.me/${cleanWa}`;
      waBtn.hidden = false;
    }

    // Location
    const locVal = $("#contactLocationValue");
    if (locVal && cleanLoc) {
      locVal.textContent = cleanLoc;
    }

    // Copy Portfolio Summary (always functional!)
    const copySummaryBtn = $("#copySummaryBtn");
    if (copySummaryBtn) {
      copySummaryBtn.addEventListener("click", () => {
        const summaryLines = [
          "Ayomide — Web Developer (HTML, CSS & JavaScript)",
          "Featured Projects:",
          `• Nicky Store LTD (Live): ${PORTFOLIO_CONFIG.liveUrls["nicky-store"]}`,
          PORTFOLIO_CONFIG.liveUrls["kudzez-farm"]
            ? `• Kudzez Old Town Farm (Live): ${PORTFOLIO_CONFIG.liveUrls["kudzez-farm"]}`
            : "• Kudzez Old Town Farm (Agricultural Website)",
          PORTFOLIO_CONFIG.liveUrls["weather-checker"]
            ? `• Farm Weather Checker (Live): ${PORTFOLIO_CONFIG.liveUrls["weather-checker"]}`
            : "• Farm Weather Checker (Open-Meteo Weather App)"
        ];
        if (cleanEmail) summaryLines.push(`Email: ${cleanEmail}`);
        if (cleanPhone) summaryLines.push(`Phone: ${cleanPhone}`);
        copyText(summaryLines.join("\n"), "Portfolio summary copied to clipboard.");
      });
    }

    // Professional Social Media Links (render ONLY real configured URLs)
    const socialMeta = [
      {
        key: "linkedin",
        label: "LinkedIn",
        icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>`
      },
      {
        key: "github",
        label: "GitHub",
        icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path></svg>`
      },
      {
        key: "x",
        label: "X (Twitter)",
        icon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l11.733 16h4.267l-11.733 -16z"></path><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"></path></svg>`
      },
      {
        key: "instagram",
        label: "Instagram",
        icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`
      }
    ];

    const socialLinks = $("#socialLinks");
    const socialEmptyNote = $("#socialEmptyNote");
    const socialCfg = PORTFOLIO_CONFIG.social || {};

    if (socialLinks) {
      let rendered = 0;
      socialMeta.forEach(({ key, label, icon }) => {
        const raw = (socialCfg[key] || "").trim();
        if (!raw) return;
        const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
        const pill = document.createElement("a");
        pill.href = href;
        pill.target = "_blank";
        pill.rel = "noopener noreferrer";
        pill.className = "social-pill";
        pill.innerHTML = `${icon}<span>${label}</span>`;
        socialLinks.appendChild(pill);
        rendered += 1;
      });

      if (rendered > 0) {
        socialLinks.hidden = false;
        if (socialEmptyNote) socialEmptyNote.hidden = true;
      }
    }
  }

  hydrateLiveUrls();
  hydrateContactDetails();

  // --------------------------------------------------------------------------
  // 3. Scroll Header, Progress Bar, Active Nav Spy & Back-to-Top
  // --------------------------------------------------------------------------
  const siteHeader = $("#siteHeader");
  const scrollProgress = $("#scrollProgress");
  const backToTop = $("#backToTop");
  const sections = $$("main section[id]");
  const navLinks = $$(".site-nav .nav-link");

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollY > 36);
    }

    if (scrollProgress && maxScroll > 0) {
      const pct = Math.min((scrollY / maxScroll) * 100, 100);
      scrollProgress.style.width = `${pct}%`;
    }

    if (backToTop) {
      backToTop.classList.toggle("show", scrollY > 420);
    }

    // Active section highlight
    let currentId = "home";
    const probe = scrollY + 180;
    sections.forEach((sec) => {
      if (probe >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("active", isMatch);
    });
  }

  window.addEventListener("scroll", updateOnScroll, { passive: true });
  updateOnScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  }

  // --------------------------------------------------------------------------
  // 4. Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  const menuToggle = $("#menuToggle");
  const siteNav = $("#siteNav");

  function setMenuOpen(open) {
    if (!menuToggle || !siteNav) return;
    menuToggle.classList.toggle("open", open);
    siteNav.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.contains("open");
      setMenuOpen(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        siteNav.classList.contains("open") &&
        !siteNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 5. Reveal Animations & Skill Ring Animation (Bulletproof Fallback)
  // --------------------------------------------------------------------------
  const revealItems = $$(".reveal");
  const ringCircles = $$(".ring-progress");

  function revealElement(el) {
    if (!el || el.classList.contains("is-visible")) return;
    el.classList.add("is-visible");
    $$(".ring-progress", el).forEach((circle) => {
      circle.style.strokeDashoffset = circle.dataset.offset || "32";
    });
  }

  function revealAllVisibleOrPassed() {
    const viewBottom = window.innerHeight + 120;
    revealItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewBottom) {
        revealElement(el);
      }
    });
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(revealElement);
    ringCircles.forEach((circle) => {
      circle.style.strokeDashoffset = circle.dataset.offset || "32";
    });
  } else {
    // Only hide below-the-fold items once JS + IntersectionObserver are active
    document.documentElement.classList.add("js-reveal");

    // Immediately show hero and anything already in view on initial paint
    revealAllVisibleOrPassed();

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealElement(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 100px 0px" }
    );

    revealItems.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        revealObserver.observe(el);
      }
    });

    // Passive scroll fallback for fast jumps or mobile browsers
    window.addEventListener("scroll", revealAllVisibleOrPassed, { passive: true });
    window.addEventListener("resize", revealAllVisibleOrPassed, { passive: true });

    // Ensure jumping via anchor links immediately reveals the destination section
    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", () => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const targetEl = $(targetId);
        if (targetEl) {
          $$(".reveal", targetEl).forEach(revealElement);
          if (targetEl.classList.contains("reveal")) revealElement(targetEl);
        }
        setTimeout(revealAllVisibleOrPassed, 250);
      });
    });

    // Final safety net: never leave any section stuck invisible
    setTimeout(revealAllVisibleOrPassed, 900);
    setTimeout(() => {
      revealItems.forEach(revealElement);
      ringCircles.forEach((circle) => {
        circle.style.strokeDashoffset = circle.dataset.offset || "32";
      });
    }, 2200);
  }

  // --------------------------------------------------------------------------
  // 6. Project Category Filtering
  // --------------------------------------------------------------------------
  const filterBtns = $$(".filter-btn");
  const projectCards = $$(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const category = card.dataset.category || "";
        const match = filter === "all" || category === filter;
        card.classList.toggle("is-filtered-out", !match);
        if (match) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  // --------------------------------------------------------------------------
  // 7. Screenshot Lightbox Modal
  // --------------------------------------------------------------------------
  const lightboxModal = $("#lightboxModal");
  const lightboxImage = $("#lightboxImage");
  const lightboxTitle = $("#lightboxTitle");
  const lightboxCaption = $("#lightboxCaption");
  const lightboxLiveBtn = $("#lightboxLiveBtn");
  const lightboxClose = $("#lightboxClose");

  let lastFocusedEl = null;

  function openLightbox({ src, title, caption, url }) {
    if (!lightboxModal || !lightboxImage) return;
    lastFocusedEl = document.activeElement;

    lightboxImage.src = src;
    lightboxImage.alt = title ? `Screenshot of ${title}` : "Project screenshot";
    if (lightboxTitle) lightboxTitle.textContent = title || "Project Preview";
    if (lightboxCaption) lightboxCaption.textContent = caption || "";

    if (lightboxLiveBtn) {
      if (url && url.trim()) {
        lightboxLiveBtn.href = url.trim();
        lightboxLiveBtn.hidden = false;
      } else {
        lightboxLiveBtn.removeAttribute("href");
        lightboxLiveBtn.hidden = true;
      }
    }

    lightboxModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightboxModal || lightboxModal.hidden) return;
    lightboxModal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  $$("[data-lightbox-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLightbox({
        src: btn.getAttribute("data-lightbox-src"),
        title: btn.getAttribute("data-lightbox-title"),
        caption: btn.getAttribute("data-lightbox-caption"),
        url: btn.getAttribute("data-lightbox-url")
      });
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightboxModal) {
    lightboxModal.addEventListener("click", (event) => {
      if (event.target === lightboxModal) closeLightbox();
    });
  }

  // --------------------------------------------------------------------------
  // 8. Pending Live URL Info Modal
  // --------------------------------------------------------------------------
  const pendingModal = $("#pendingModal");
  const pendingModalTitle = $("#pendingModalTitle");
  const pendingModalBody = $("#pendingModalBody");
  const pendingPreviewBtn = $("#pendingPreviewBtn");
  const pendingModalClose = $("#pendingModalClose");
  const pendingCloseBtn = $("#pendingCloseBtn");

  let activePendingCard = null;

  function openPendingModal(projectId, title) {
    if (!pendingModal) return;
    lastFocusedEl = document.activeElement;
    activePendingCard = $(`[data-project-id="${projectId}"]`);

    if (pendingModalTitle) {
      pendingModalTitle.textContent = `${title} — Live URL Pending`;
    }
    if (pendingModalBody) {
      pendingModalBody.textContent =
        `The live link for ${title} has not been provided yet, so no placeholder URL is used. ` +
        `Once the link is added to PORTFOLIO_CONFIG in script.js, this button automatically becomes a working live link.`;
    }

    pendingModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (pendingModalClose) pendingModalClose.focus();
  }

  function closePendingModal() {
    if (!pendingModal || pendingModal.hidden) return;
    pendingModal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  $$("[data-pending-title]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const projectId = btn.getAttribute("data-project-live");
      const title = btn.getAttribute("data-pending-title") || "Project";
      // Only show modal if URL is still unconfigured
      if (!PORTFOLIO_CONFIG.liveUrls[projectId]) {
        openPendingModal(projectId, title);
      }
    });
  });

  if (pendingModalClose) pendingModalClose.addEventListener("click", closePendingModal);
  if (pendingCloseBtn) pendingCloseBtn.addEventListener("click", closePendingModal);

  if (pendingPreviewBtn) {
    pendingPreviewBtn.addEventListener("click", () => {
      const card = activePendingCard;
      closePendingModal();
      if (!card) return;
      const previewTrigger = $("[data-lightbox-src]", card);
      if (previewTrigger) {
        openLightbox({
          src: previewTrigger.getAttribute("data-lightbox-src"),
          title: previewTrigger.getAttribute("data-lightbox-title"),
          caption: previewTrigger.getAttribute("data-lightbox-caption"),
          url: previewTrigger.getAttribute("data-lightbox-url")
        });
      }
    });
  }

  if (pendingModal) {
    pendingModal.addEventListener("click", (event) => {
      if (event.target === pendingModal) closePendingModal();
    });
  }

  // Global Escape key closes open modals/drawer
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeLightbox();
    closePendingModal();
    setMenuOpen(false);
  });

  // --------------------------------------------------------------------------
  // 9. Contact Form Validation, Live Counter & Functional Actions
  // --------------------------------------------------------------------------
  const contactForm = $("#contactForm");
  const formStatus = $("#formStatus");
  const formStatusText = $("#formStatusText");
  const formStatusActions = $("#formStatusActions");
  const copyDraftBtn = $("#copyDraftBtn");
  const clearDraftBtn = $("#clearDraftBtn");
  const senderNameInput = $("#senderName");
  const senderEmailInput = $("#senderEmail");
  const senderOrgInput = $("#senderOrg");
  const senderSubjectInput = $("#senderSubject");
  const senderMessageInput = $("#senderMessage");
  const charCounter = $("#charCounter");
  const errorName = $("#errorName");
  const errorEmail = $("#errorEmail");
  const errorMessage = $("#errorMessage");

  let lastPreparedDraft = "";

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
      errorEl.hidden = false;
    } else {
      inputEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
      errorEl.hidden = true;
    }
  }

  if (senderMessageInput && charCounter) {
    senderMessageInput.addEventListener("input", () => {
      charCounter.textContent = `${senderMessageInput.value.length} / 1000`;
      if (senderMessageInput.value.trim()) {
        setFieldError(senderMessageInput, errorMessage, "");
      }
    });
  }

  if (senderNameInput) {
    senderNameInput.addEventListener("input", () => {
      if (senderNameInput.value.trim()) setFieldError(senderNameInput, errorName, "");
    });
  }

  if (senderEmailInput) {
    senderEmailInput.addEventListener("input", () => {
      if (senderEmailInput.value.trim()) setFieldError(senderEmailInput, errorEmail, "");
    });
  }

  if (copyDraftBtn) {
    copyDraftBtn.addEventListener("click", () => {
      if (!lastPreparedDraft) return;
      copyText(lastPreparedDraft, "Formatted inquiry copied to clipboard.");
    });
  }

  if (clearDraftBtn && contactForm && formStatus) {
    clearDraftBtn.addEventListener("click", () => {
      contactForm.reset();
      lastPreparedDraft = "";
      if (charCounter) charCounter.textContent = "0 / 1000";
      setFieldError(senderNameInput, errorName, "");
      setFieldError(senderEmailInput, errorEmail, "");
      setFieldError(senderMessageInput, errorMessage, "");
      formStatus.hidden = true;
      if (formStatusActions) formStatusActions.hidden = true;
      if (senderNameInput) senderNameInput.focus();
    });
  }

  if (contactForm && formStatus && formStatusText) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = (senderNameInput?.value || "").trim();
      const email = (senderEmailInput?.value || "").trim();
      const org = (senderOrgInput?.value || "").trim();
      const subject = (senderSubjectInput?.value || "Portfolio Inquiry").trim();
      const message = (senderMessageInput?.value || "").trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      let valid = true;
      if (!name) {
        setFieldError(senderNameInput, errorName, "Please enter your name.");
        valid = false;
      } else {
        setFieldError(senderNameInput, errorName, "");
      }

      if (!email || !emailRegex.test(email)) {
        setFieldError(senderEmailInput, errorEmail, "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(senderEmailInput, errorEmail, "");
      }

      if (!message) {
        setFieldError(senderMessageInput, errorMessage, "Please write a brief message.");
        valid = false;
      } else {
        setFieldError(senderMessageInput, errorMessage, "");
      }

      if (!valid) {
        formStatusText.textContent = "Please fix the highlighted fields before continuing.";
        formStatus.classList.add("error");
        formStatus.hidden = false;
        if (formStatusActions) formStatusActions.hidden = true;
        return;
      }

      formStatus.classList.remove("error");

      lastPreparedDraft = [
        `Subject: ${subject}`,
        `Name: ${name}`,
        `Email: ${email}`,
        org ? `Organization: ${org}` : null,
        "",
        message
      ]
        .filter((line) => line !== null)
        .join("\n");

      const targetEmail = (PORTFOLIO_CONFIG.contact.email || "").trim();
      if (targetEmail) {
        const mailSubject = encodeURIComponent(`${subject} — ${name}`);
        const mailBody = encodeURIComponent(
          `Name: ${name}\nEmail: ${email}${org ? `\nOrganization: ${org}` : ""}\n\n${message}`
        );
        window.location.href = `mailto:${targetEmail}?subject=${mailSubject}&body=${mailBody}`;
        formStatusText.textContent =
          "Opening your email app with a pre-filled draft to Ayomide. You can also copy the formatted message below.";
        formStatus.hidden = false;
        if (formStatusActions) formStatusActions.hidden = false;
        showToast("Email draft opened.");
      } else {
        formStatusText.textContent =
          `Thank you, ${name}. Your inquiry is validated and formatted — click "Copy Message" below to save it. ` +
          `Direct email launching activates automatically once Ayomide adds an email address in PORTFOLIO_CONFIG inside script.js.`;
        formStatus.hidden = false;
        if (formStatusActions) formStatusActions.hidden = false;
        showToast("Inquiry ready — you can copy it below.");
      }
    });
  }
});
