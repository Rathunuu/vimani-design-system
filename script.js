document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const navLinks = document.querySelectorAll(".nav-link");
  const topTabs = document.querySelectorAll("[data-tab-btn]");
  const tabSections = document.querySelectorAll("section[data-tab]");
  const sideGroups = document.querySelectorAll(".side-group");

  // ---------- Dark mode ----------
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      if (themeIcon) themeIcon.textContent = "☀";
      if (themeLabel) themeLabel.textContent = "Light";
    } else {
      root.removeAttribute("data-theme");
      if (themeIcon) themeIcon.textContent = "☾";
      if (themeLabel) themeLabel.textContent = "Dark";
    }
  }

  let savedTheme = "light";
  try {
    savedTheme = localStorage.getItem("vimani-theme") || "light";
  } catch (error) {
    savedTheme = "light";
  }
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("vimani-theme", next);
      } catch (error) {
        /* storage not available */
      }
    });
  }

  // ---------- Top tabs ----------
  function showTab(name) {
    document.body.classList.add("tabs-ready");

    topTabs.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tabBtn === name);
    });

    tabSections.forEach((section) => {
      section.classList.toggle("tab-active", section.dataset.tab === name);
    });

    sideGroups.forEach((group) => {
      group.classList.toggle("group-active", group.dataset.group === name);
    });
  }

  function currentTab() {
    const active = document.querySelector(".top-tab.active");
    return active ? active.dataset.tabBtn : "overview";
  }

  function goToTop() {
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  topTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      showTab(btn.dataset.tabBtn);
      goToTop();
      updateActiveLink();
    });
  });

  // ---------- Go to any section (switches tab if needed) ----------
  function goToId(id, instant) {
    const target = document.getElementById(id);
    if (!target) return false;

    const owner = target.closest("section[data-tab]");
    let changed = false;

    if (owner && owner.dataset.tab !== currentTab()) {
      showTab(owner.dataset.tab);
      changed = true;
    }

    target.scrollIntoView({
      behavior: instant || changed ? "instant" : "smooth",
      block: "start"
    });

    return true;
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || href.length < 2) return;

      const id = href.slice(1);

      if (document.getElementById(id)) {
        event.preventDefault();
        goToId(id, false);
        history.replaceState(null, "", href);
        setTimeout(updateActiveLink, 50);
      }
    });
  });

  // ---------- Sidebar active state (scroll spy) ----------
  function updateActiveLink() {
    const targets = document.querySelectorAll(
      "main section[id], main .component-block[id]"
    );

    let currentId = null;

    targets.forEach((el) => {
      if (el.offsetParent === null) return; // hidden tab

      const top = el.getBoundingClientRect().top + window.scrollY;

      if (window.scrollY >= top - 160) {
        currentId = el.id;
      }
    });

    if (!currentId) {
      const firstVisible = document.querySelector("main section.tab-active");
      currentId = firstVisible ? firstVisible.id : "overview";
    }

    navLinks.forEach((link) => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${currentId}`
      );
    });
  }

  window.addEventListener("scroll", updateActiveLink);

  // ---------- Search ("Find a part") ----------
  const searchInput = document.getElementById("partSearch");
  const noResults = document.getElementById("noResults");

  function runSearch() {
    const query = searchInput.value.trim().toLowerCase();
    let totalMatches = 0;

    sideGroups.forEach((group) => {
      const links = group.querySelectorAll(".nav-link");
      let groupMatches = 0;

      links.forEach((link) => {
        const match =
          !query || link.textContent.toLowerCase().includes(query);
        link.classList.toggle("search-hidden", !match);
        if (match) groupMatches++;
      });

      totalMatches += groupMatches;

      if (query) {
        group.style.display = groupMatches ? "flex" : "none";
      } else {
        group.style.display = "";
      }
    });

    if (noResults) {
      noResults.classList.toggle("show", Boolean(query) && totalMatches === 0);
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", runSearch);

    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        searchInput.value = "";
        runSearch();
        searchInput.blur();
      }
    });

    document.addEventListener("keydown", (event) => {
      const tag = (event.target.tagName || "").toLowerCase();
      const typing =
        tag === "input" || tag === "textarea" || event.target.isContentEditable;

      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchInput.focus();
      }
    });
  }

  // ---------- Start state ----------
  const startHash = window.location.hash.slice(1);
  const startTarget = startHash ? document.getElementById(startHash) : null;
  const startOwner = startTarget ? startTarget.closest("section[data-tab]") : null;

  showTab(startOwner ? startOwner.dataset.tab : "overview");

  if (startTarget) {
    setTimeout(() => goToId(startHash, true), 0);
  }

  updateActiveLink();

  // ---------- Copy color codes when clicked ----------
  const colorItems = document.querySelectorAll(
    ".color-card, .color-swatch, [data-color]"
  );

  colorItems.forEach((item) => {
    item.addEventListener("click", async () => {
      const colorCode =
        item.getAttribute("data-color") ||
        item.querySelector(".color-hex")?.textContent?.trim() ||
        item.querySelector(".color-code")?.textContent?.trim();

      if (!colorCode) return;

      try {
        await navigator.clipboard.writeText(colorCode);

        const originalText = item.getAttribute("aria-label");
        item.setAttribute("aria-label", "Copied!");

        setTimeout(() => {
          if (originalText) {
            item.setAttribute("aria-label", originalText);
          } else {
            item.removeAttribute("aria-label");
          }
        }, 1200);
      } catch (error) {
        console.warn("Could not copy color code:", error);
      }
    });
  });

  // ---------- Motion preview ----------
  const motionButtons = document.querySelectorAll(
    ".motion-preview, [data-motion-preview]"
  );

  motionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      button.classList.remove("motion-active");

      void button.offsetWidth;

      button.classList.add("motion-active");

      setTimeout(() => {
        button.classList.remove("motion-active");
      }, 700);
    });
  });

  // ---------- Mobile sidebar toggle (if menu button exists) ----------
  const menuButton = document.querySelector(
    ".menu-toggle, .mobile-menu-button"
  );

  const sidebar = document.querySelector(".sidebar");

  if (menuButton && sidebar) {
    menuButton.addEventListener("click", () => {
      sidebar.classList.toggle("sidebar-open");

      const isOpen = sidebar.classList.contains("sidebar-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        sidebar.classList.remove("sidebar-open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }
});
