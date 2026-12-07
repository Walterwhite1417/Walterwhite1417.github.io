/* ==========================================================================
   Dr. Md. Maniruzzaman — Academic Portfolio & SMILE Lab Router & Theme Logic
   Pure Vanilla JavaScript (GitHub Pages ready, zero external dependencies)
   ========================================================================== */

(function () {
  "use strict";

  var ROUTES = {
    about: {
      file: "sections/about.html",
      title: "Dr. Md. Maniruzzaman | SMILE Lab — Khulna University",
    },
    publications: {
      file: "sections/publications.html",
      title: "Publications | Dr. Md. Maniruzzaman",
    },
    projects: {
      file: "sections/projects.html",
      title: "Research Projects | Dr. Md. Maniruzzaman",
    },
    teaching: {
      file: "sections/teaching.html",
      title: "Teaching | Dr. Md. Maniruzzaman",
    },
    smile: {
      file: "sections/smile.html",
      title: "SMILE Lab | Khulna University",
    },
  };

  var DEFAULT_ROUTE = "about";
  var sectionCache = new Map();
  var activeRequestToken = 0;

  var contentEl = document.getElementById("content");
  var navEl = document.getElementById("primary-nav");
  var navToggleBtn = document.getElementById("nav-toggle");
  var themeToggleBtn = document.getElementById("theme-toggle");
  var footerYearEl = document.getElementById("footer-year");

  /* ------------------------------------------------------------------------
     Theme Management (Light / Dark Mode with localStorage persistence)
     ------------------------------------------------------------------------ */
  function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark"
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    var normalized = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", normalized);

    try {
      localStorage.setItem("theme", normalized);
    } catch (e) {
      // Ignore storage errors in restricted environments
    }

    if (themeToggleBtn) {
      var isDark = normalized === "dark";
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  function initTheme() {
    applyTheme(getCurrentTheme());

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener("click", function () {
        var next = getCurrentTheme() === "dark" ? "light" : "dark";
        applyTheme(next);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function setMobileNavOpen(isOpen) {
    if (!navEl || !navToggleBtn) return;
    navEl.classList.toggle("is-open", isOpen);
    navToggleBtn.setAttribute("aria-expanded", String(isOpen));
  }

  function initMobileNav() {
    if (!navToggleBtn || !navEl) return;

    navToggleBtn.addEventListener("click", function () {
      var currentlyOpen = navEl.classList.contains("is-open");
      setMobileNavOpen(!currentlyOpen);
    });

    document.addEventListener("click", function (event) {
      if (
        navEl.classList.contains("is-open") &&
        !navEl.contains(event.target) &&
        !navToggleBtn.contains(event.target)
      ) {
        setMobileNavOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Hash Routing & Active Tab Highlighting
     ------------------------------------------------------------------------ */
  function getRouteFromHash() {
    var raw = window.location.hash.replace(/^#/, "").trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(ROUTES, raw)
      ? raw
      : DEFAULT_ROUTE;
  }

  function updateActiveNav(route) {
    var links = document.querySelectorAll(".nav-link[data-route]");
    links.forEach(function (link) {
      var isMatch = link.getAttribute("data-route") === route;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ------------------------------------------------------------------------
     In-Section Interactive Hydration
     ------------------------------------------------------------------------ */
  function setupImageFallbacks(container) {
    var images = container.querySelectorAll("img[data-fallback]");
    images.forEach(function (img) {
      function hideBrokenImage() {
        img.style.display = "none";
      }

      img.addEventListener("error", hideBrokenImage);
      if (img.complete && img.naturalWidth === 0) {
        hideBrokenImage();
      }
    });
  }

  function setupPublicationFilters(container) {
    var filterButtons = container.querySelectorAll("[data-year-filter]");
    var yearGroups = container.querySelectorAll(".pub-year-group[data-year]");
    if (!filterButtons.length || !yearGroups.length) return;

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var selectedYear = btn.getAttribute("data-year-filter");

        filterButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        yearGroups.forEach(function (group) {
          var groupYear = group.getAttribute("data-year");
          var visible = selectedYear === "all" || groupYear === selectedYear;
          group.classList.toggle("is-hidden", !visible);
        });
      });
    });
  }

  function setupInternalRouteLinks(container) {
    var links = container.querySelectorAll("a[data-route]");
    links.forEach(function (link) {
      link.addEventListener("click", function (event) {
        var targetRoute = link.getAttribute("data-route");
        if (targetRoute && Object.prototype.hasOwnProperty.call(ROUTES, targetRoute)) {
          event.preventDefault();
          navigateTo(targetRoute);
        }
      });
    });
  }

  function extractScholarUserId(url) {
    if (!url) return "";
    var match = url.match(/[?&]user=([^&#]+)/i);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function hydrateSmileProfiles(container) {
    var cards = container.querySelectorAll("[data-scholar], [data-photo]");
    cards.forEach(function (card) {
      var scholarUrl = (card.getAttribute("data-scholar") || "").trim();
      var customPhoto = (card.getAttribute("data-photo") || "").trim();
      var img = card.querySelector(".member-avatar img");
      var linksEl = card.querySelector(".member-links");
      var scholarId = extractScholarUserId(scholarUrl);

      if (linksEl) {
        if (scholarUrl) {
          var anchor = document.createElement("a");
          anchor.href = scholarUrl;
          anchor.target = "_blank";
          anchor.rel = "noopener";
          anchor.textContent = "Google Scholar";
          linksEl.innerHTML = "";
          linksEl.appendChild(anchor);
          linksEl.hidden = false;
        } else {
          linksEl.innerHTML = "";
          linksEl.hidden = true;
        }
      }

      if (img) {
        var resolvedPhoto =
          customPhoto ||
          (scholarId
            ? "https://scholar.googleusercontent.com/citations?view_op=view_photo&user=" +
              encodeURIComponent(scholarId)
            : "");

        if (resolvedPhoto) {
          img.style.display = "block";
          img.setAttribute("referrerpolicy", "no-referrer");
          img.src = resolvedPhoto;
        } else {
          img.removeAttribute("src");
          img.style.display = "none";
        }
      }
    });
  }

  function hydrateSection(route) {
    if (!contentEl) return;
    if (route === "smile") {
      hydrateSmileProfiles(contentEl);
    }
    setupImageFallbacks(contentEl);
    setupInternalRouteLinks(contentEl);
    if (route === "publications") {
      setupPublicationFilters(contentEl);
    }
  }

  /* ------------------------------------------------------------------------
     Section Loader (fetch sections/*.html without full page reload)
     ------------------------------------------------------------------------ */
  function renderSectionHtml(route, html) {
    if (!contentEl) return;
    contentEl.innerHTML =
      '<div class="section-view" data-section="' + route + '">' + html + "</div>";
    document.title = ROUTES[route].title;
    hydrateSection(route);
  }

  function renderError(route) {
    if (!contentEl) return;
    var isFileProtocol = window.location.protocol === "file:";
    var hint = isFileProtocol
      ? "Local file:// URLs block fetch() in most browsers. Serve this folder via GitHub Pages or a local static server (e.g., python3 -m http.server)."
      : "Please check your connection or verify that " +
        ROUTES[route].file +
        " exists.";

    contentEl.innerHTML =
      '<div class="error-state" role="alert">' +
      "<p><strong>Unable to load section:</strong> <code>" +
      ROUTES[route].file +
      "</code></p>" +
      "<p>" +
      hint +
      "</p>" +
      '<button type="button" class="retry-btn" id="retry-load-btn">Retry</button>' +
      "</div>";

    var retryBtn = document.getElementById("retry-load-btn");
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        sectionCache.delete(route);
        loadSection(route, false);
      });
    }
  }

  function loadSection(route, shouldScrollTop) {
    var target = Object.prototype.hasOwnProperty.call(ROUTES, route)
      ? route
      : DEFAULT_ROUTE;
    var requestToken = ++activeRequestToken;

    updateActiveNav(target);
    setMobileNavOpen(false);

    if (shouldScrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (sectionCache.has(target)) {
      renderSectionHtml(target, sectionCache.get(target));
      return;
    }

    if (contentEl) {
      contentEl.innerHTML =
        '<div class="loading-state" role="status"><p>Loading&hellip;</p></div>';
    }

    fetch(ROUTES[target].file)
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.text();
      })
      .then(function (html) {
        if (requestToken !== activeRequestToken) return;
        sectionCache.set(target, html);
        renderSectionHtml(target, html);
      })
      .catch(function () {
        if (requestToken !== activeRequestToken) return;
        renderError(target);
      });
  }

  function navigateTo(route) {
    var normalized = Object.prototype.hasOwnProperty.call(ROUTES, route)
      ? route
      : DEFAULT_ROUTE;
    var nextHash = "#" + normalized;

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      loadSection(normalized, true);
    }
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  function initNavigation() {
    document.querySelectorAll(".site-brand[data-route], .nav-link[data-route], .site-footer a[data-route]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        var route = link.getAttribute("data-route");
        if (route && Object.prototype.hasOwnProperty.call(ROUTES, route)) {
          event.preventDefault();
          navigateTo(route);
        }
      });
    });

    window.addEventListener("hashchange", function () {
      loadSection(getRouteFromHash(), true);
    });
  }

  function init() {
    if (footerYearEl) {
      footerYearEl.textContent = String(new Date().getFullYear());
    }
    initTheme();
    initMobileNav();
    initNavigation();
    loadSection(getRouteFromHash(), false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
