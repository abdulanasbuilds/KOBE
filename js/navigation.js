/* Header behaviour, full-screen menu, and current-page state. */
(function () {
  "use strict";

  const header = document.querySelector("[data-header]");
  const menu = document.querySelector("[data-menu]");
  const openButton = document.querySelector("[data-menu-open]");
  const closeButton = document.querySelector("[data-menu-close]");
  let lastFocused = null;

  /* Header gains a denser background after the first scroll. */
  if (header) {
    let ticking = false;

    const updateHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateHeader);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateHeader();
  }

  /* Mark the active page in both navigation surfaces. */
  const normalise = function (value) {
    let path = value.replace(/index\.html$/, "");
    if (path.length > 1) path = path.replace(/\/$/, "");
    return path || "/";
  };

  const current = normalise(window.location.pathname);
  document
    .querySelectorAll(".primary-nav a, .menu-nav__list a")
    .forEach(function (link) {
      const target = normalise(new URL(link.href, window.location.origin).pathname);
      if (target === current) link.setAttribute("aria-current", "page");
    });

  if (!menu || !openButton) return;

  const setExpanded = function (value) {
    openButton.setAttribute("aria-expanded", value ? "true" : "false");
  };

  const lockScroll = function (locked) {
    document.documentElement.classList.toggle("menu-open", locked);
  };

  const openMenu = function () {
    lastFocused = document.activeElement;

    if (typeof menu.showModal === "function") {
      if (!menu.open) menu.showModal();
    } else {
      menu.setAttribute("open", "");
    }

    lockScroll(true);
    setExpanded(true);

    window.requestAnimationFrame(function () {
      if (closeButton) closeButton.focus();
    });
  };

  const closeMenu = function (restoreFocus) {
    if (typeof menu.close === "function" && menu.open) {
      menu.close();
    } else {
      menu.removeAttribute("open");
      lockScroll(false);
      setExpanded(false);
    }

    if (restoreFocus !== false) {
      window.requestAnimationFrame(function () {
        if (lastFocused && typeof lastFocused.focus === "function") {
          lastFocused.focus();
        } else {
          openButton.focus();
        }
      });
    }
  };

  openButton.addEventListener("click", openMenu);

  if (closeButton) {
    closeButton.addEventListener("click", function () {
      closeMenu(true);
    });
  }

  menu.addEventListener("close", function () {
    lockScroll(false);
    setExpanded(false);
  });

  menu.addEventListener("cancel", function () {
    lockScroll(false);
    setExpanded(false);
  });

  /* Keep keyboard focus inside the modal even when native dialog cycling is inconsistent. */
  menu.addEventListener("keydown", function (event) {
    if (event.key !== "Tab") return;

    const focusables = Array.from(
      menu.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (node) {
      return !node.hidden && node.getClientRects().length > 0;
    });

    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (!menu.contains(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* Clicking the backdrop (the dialog element itself) closes the menu. */
  menu.addEventListener("click", function (event) {
    if (event.target === menu) closeMenu(true);
  });

  menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      closeMenu(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.hasAttribute("open")) {
      closeMenu(true);
    }
  });

  if (window.matchMedia) {
    const desktop = window.matchMedia("(min-width: 1040px)");
    const handleChange = function (event) {
      if (event.matches && menu.hasAttribute("open")) closeMenu(false);
    };

    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", handleChange);
    }
  }
})();