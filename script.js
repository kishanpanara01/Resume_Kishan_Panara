/**
 * KISHAN PANARA — PHARMACEUTICAL PORTFOLIO & RESUME SCRIPT
 * Handles responsive navigation, smooth scrolling, active section tracking,
 * A4 printing / PDF export, inline resume editing with print mirroring,
 * and back-to-top button behavior.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "kishan_panara_portfolio_resume_v3";
  const DEFAULT_PAGE_TITLE = document.title;
  const PDF_DOCUMENT_TITLE = "Kishan_Panara_Pharmacy_Resume";

  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("section[id], footer[id]"));

  const printA4Btn = document.getElementById("printA4Btn");
  const heroPrintBtn = document.getElementById("heroPrintBtn");
  const expPrintBtn = document.getElementById("expPrintBtn");
  const downloadPdfBtn = document.getElementById("downloadPdfBtn");
  const calloutDownloadBtn = document.getElementById("calloutDownloadBtn");
  const footerDownloadBtn = document.getElementById("footerDownloadBtn");

  const editToggleBtn = document.getElementById("editToggleBtn");
  const editBtnLabel = document.getElementById("editBtnLabel");
  const editBanner = document.getElementById("editBanner");
  const resetResumeBtn = document.getElementById("resetResumeBtn");

  const editableElements = Array.from(document.querySelectorAll(".editable[data-edit-id]"));
  const backToTopBtn = document.getElementById("backToTopBtn");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;
  let isEditMode = false;

  const originalContent = {};
  editableElements.forEach((el) => {
    originalContent[el.dataset.editId] = el.textContent.trim();
  });

  function showToast(message, durationMs = 4200) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, durationMs);
  }

  /* ------------------------------------------------------------------------
     1. Responsive Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  function closeMobileMenu() {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const willOpen = !navMenu.classList.contains("open");
      navMenu.classList.toggle("open", willOpen);
      navToggle.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (event) => {
      if (!navMenu.classList.contains("open")) return;
      const header = document.querySelector(".site-header");
      if (header && !header.contains(event.target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("open")) {
        closeMobileMenu();
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Smooth Scrolling & Active Nav Highlight
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetSelector = anchor.getAttribute("href");
      if (!targetSelector || targetSelector === "#") return;
      if (targetSelector === "#top") {
        event.preventDefault();
        closeMobileMenu();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const targetEl = document.querySelector(targetSelector);
      if (targetEl) {
        event.preventDefault();
        closeMobileMenu();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  function updateActiveNavLink() {
    const scrollPos = window.scrollY + 140;
    let currentId = "top";

    sections.forEach((sec) => {
      if (sec.id && scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  }

  /* ------------------------------------------------------------------------
     3. Back-to-Top Button
     ------------------------------------------------------------------------ */
  function updateBackToTopVisibility() {
    if (!backToTopBtn) return;
    backToTopBtn.classList.toggle("visible", window.scrollY > 300);
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      updateActiveNavLink();
      updateBackToTopVisibility();
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     4. Print A4 & Download PDF Actions
     ------------------------------------------------------------------------ */
  function triggerPrintDialog(forPdfDownload) {
    closeMobileMenu();
    syncMirroredFields();

    const wasEditing = isEditMode;
    if (wasEditing) {
      setEditMode(false);
    }

    document.title = PDF_DOCUMENT_TITLE;

    if (forPdfDownload) {
      showToast('Select "Save as PDF" in the print dialog to download your A4 resume.', 5000);
    }

    setTimeout(() => {
      window.print();
      document.title = DEFAULT_PAGE_TITLE;
      if (wasEditing) {
        setEditMode(true);
      }
    }, 120);
  }

  [printA4Btn, heroPrintBtn, expPrintBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", () => triggerPrintDialog(false));
  });

  [downloadPdfBtn, calloutDownloadBtn, footerDownloadBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", () => triggerPrintDialog(true));
  });

  /* ------------------------------------------------------------------------
     5. Inline Editable Resume Support + Mirroring to Print Header & Footer
     ------------------------------------------------------------------------ */
  function syncContactHref(id, value) {
    const clean = value.trim();
    const targets = document.querySelectorAll(
      `[data-edit-id="${id}"], [data-mirror-href="${id}"]`
    );

    targets.forEach((el) => {
      if (el.tagName !== "A") return;
      if (id === "phone") {
        const digits = clean.replace(/[^\d+]/g, "");
        if (digits) el.setAttribute("href", `tel:${digits}`);
      } else if (id === "email") {
        if (clean) el.setAttribute("href", `mailto:${clean}`);
      } else if (id === "linkedin") {
        if (clean) {
          el.setAttribute("href", /^https?:\/\//i.test(clean) ? clean : `https://${clean}`);
        }
      }

      const strongChild = el.querySelector("strong");
      if (strongChild) {
        strongChild.textContent = clean;
      } else if (el.hasAttribute("data-mirror-href") && id !== "linkedin") {
        el.textContent = clean;
      }
    });
  }

  function syncMirroredFields() {
    ["location", "phone", "email", "linkedin"].forEach((id) => {
      const source = document.querySelector(`.editable[data-edit-id="${id}"]`);
      if (!source) return;
      const val = source.textContent.trim();
      document.querySelectorAll(`[data-mirror="${id}"]`).forEach((target) => {
        target.textContent = val;
      });
      syncContactHref(id, val);
    });
  }

  function loadSavedEdits() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      editableElements.forEach((el) => {
        const id = el.dataset.editId;
        if (saved[id]) {
          el.textContent = saved[id];
        }
      });
    } catch {
      // Ignore storage restrictions
    }
  }

  function saveCurrentEdits() {
    try {
      const payload = {};
      editableElements.forEach((el) => {
        payload[el.dataset.editId] = el.textContent.trim();
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage access restrictions
    }
  }

  function setEditMode(enable) {
    isEditMode = enable;
    document.body.classList.toggle("is-editing", enable);
    if (editToggleBtn) editToggleBtn.classList.toggle("is-active", enable);
    if (editBtnLabel) editBtnLabel.textContent = enable ? "Done" : "Edit";
    if (editBanner) editBanner.hidden = !enable;

    editableElements.forEach((el) => {
      el.setAttribute("contenteditable", enable ? "true" : "false");
    });
  }

  if (editToggleBtn) {
    editToggleBtn.addEventListener("click", () => {
      const next = !isEditMode;
      setEditMode(next);
      if (!next) {
        syncMirroredFields();
        saveCurrentEdits();
        showToast("Resume changes saved locally in your browser.");
      }
    });
  }

  editableElements.forEach((el) => {
    el.addEventListener("input", () => {
      syncMirroredFields();
      saveCurrentEdits();
    });
    el.addEventListener("click", (event) => {
      if (isEditMode && el.tagName === "A") {
        event.preventDefault();
      }
    });
  });

  if (resetResumeBtn) {
    resetResumeBtn.addEventListener("click", () => {
      editableElements.forEach((el) => {
        const id = el.dataset.editId;
        if (originalContent[id] !== undefined) {
          el.textContent = originalContent[id];
        }
      });
      syncMirroredFields();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage access restrictions
      }
      showToast("Resume restored to original template content.");
    });
  }

  // Initialize
  loadSavedEdits();
  syncMirroredFields();
  updateActiveNavLink();
  updateBackToTopVisibility();
})();
