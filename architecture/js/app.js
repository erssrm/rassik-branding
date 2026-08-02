/**
 * Rasik Architecture Portal — app shell: routing, detail pages, search,
 * breadcrumbs, theme. Reads everything from ARCH (js/data.js).
 */
(function () {
  const byId = new Map(ARCH.components.map((c) => [c.id, c]));
  const layerById = new Map(ARCH.layers.map((l) => [l.id, l]));
  const layersSorted = [...ARCH.layers].sort((a, b) => a.order - b.order);

  const els = {
    layerNavList: document.getElementById("layer-nav-list"),
    layerNav: document.getElementById("layer-nav"),
    navToggle: document.getElementById("layer-nav-toggle"),
    navBackdrop: document.getElementById("nav-backdrop"),
    breadcrumbs: document.getElementById("breadcrumbs"),
    viewDiagram: document.getElementById("view-diagram"),
    viewDetail: document.getElementById("view-detail"),
    svg: document.getElementById("diagram-svg"),
    searchInput: document.getElementById("search-input"),
    searchResults: document.getElementById("search-results"),
    themeToggle: document.getElementById("theme-toggle"),
    zoomIn: document.getElementById("zoom-in"),
    zoomOut: document.getElementById("zoom-out"),
    zoomReset: document.getElementById("zoom-reset"),
  };

  // ---------------------------------------------------------------
  // Theme
  // ---------------------------------------------------------------
  (function initTheme() {
    const saved = localStorage.getItem("rasik-arch-theme");
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    els.themeToggle.addEventListener("click", () => {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const current = document.documentElement.getAttribute("data-theme") || (prefersDark ? "dark" : "light");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("rasik-arch-theme", next);
    });
  })();

  // ---------------------------------------------------------------
  // Layer nav
  // ---------------------------------------------------------------
  function cssHueVar(layerId) {
    const map = {
      external: "external", "client-apps": "client", "shared-packages": "shared",
      "networking-edge": "edge", "security-identity": "security", "backend-services": "backend",
      "data-access": "data-access", "database-search": "db", "object-storage": "storage",
      observability: "observability", "containers-hosting": "containers", cicd: "cicd",
    };
    return `var(--hue-${map[layerId] || "client"})`;
  }

  function buildLayerNav() {
    els.layerNavList.innerHTML = "";
    layersSorted.forEach((layer) => {
      const count = ARCH.components.filter((c) => c.layerId === layer.id).length;
      const li = document.createElement("li");
      li.className = "layer-nav__item";
      li.innerHTML = `
        <a href="#/layer/${layer.id}" data-layer-id="${layer.id}" style="--layer-color:${cssHueVar(layer.id)}">
          <span class="layer-nav__dot"></span>
          <span>${escapeHtml(layer.name)}</span>
          <span class="layer-nav__count">${count}</span>
        </a>`;
      els.layerNavList.appendChild(li);
    });
  }

  function setActiveLayerNav(layerId) {
    els.layerNavList.querySelectorAll("a").forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("data-layer-id") === layerId);
    });
  }

  // mobile nav toggle
  function closeMobileNav() {
    els.layerNav.classList.remove("is-open");
    els.navBackdrop.classList.remove("is-open");
    els.navBackdrop.hidden = true;
    els.navToggle.setAttribute("aria-expanded", "false");
  }
  els.navToggle.addEventListener("click", () => {
    const open = els.layerNav.classList.toggle("is-open");
    els.navBackdrop.hidden = !open;
    els.navBackdrop.classList.toggle("is-open", open);
    els.navToggle.setAttribute("aria-expanded", String(open));
  });
  els.navBackdrop.addEventListener("click", closeMobileNav);
  els.layerNavList.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeMobileNav();
  });

  // ---------------------------------------------------------------
  // Diagram
  // ---------------------------------------------------------------
  const diagram = RasikDiagram.render(els.svg, ARCH, {
    onNodeClick: (id) => { location.hash = `#/component/${id}`; },
  });
  els.zoomIn.addEventListener("click", () => diagram.zoomIn());
  els.zoomOut.addEventListener("click", () => diagram.zoomOut());
  els.zoomReset.addEventListener("click", () => diagram.reset());

  // ---------------------------------------------------------------
  // Breadcrumbs
  // ---------------------------------------------------------------
  function renderBreadcrumbs(trail) {
    // trail: [{label, href?}] — last item has no href (current)
    els.breadcrumbs.innerHTML = trail
      .map((item, i) => {
        const isLast = i === trail.length - 1;
        const sep = i > 0 ? '<span class="sep">/</span>' : "";
        if (isLast) return `${sep}<span class="current">${escapeHtml(item.label)}</span>`;
        return `${sep}<a href="${item.href}">${escapeHtml(item.label)}</a>`;
      })
      .join(" ");
  }

  // ---------------------------------------------------------------
  // Detail page rendering
  // ---------------------------------------------------------------
  function pillLinks(ids, emptyText) {
    if (!ids || ids.length === 0) {
      return `<span class="pill-link pill-link--empty">${escapeHtml(emptyText)}</span>`;
    }
    return `<div class="pill-links">${ids
      .map((id) => {
        const c = byId.get(id);
        if (!c) return "";
        return `<a class="pill-link" href="#/component/${id}" style="--layer-color:${cssHueVar(c.layerId)}"><span class="pill-link__dot"></span>${escapeHtml(c.name)}</a>`;
      })
      .join("")}</div>`;
  }

  function listCard(title, items, iconPath) {
    if (!items || items.length === 0) return "";
    return `<div class="detail-card">
      <h2>${title}</h2>
      <ul>${items.map((i) => `<li>${linkify(escapeHtml(i))}</li>`).join("")}</ul>
    </div>`;
  }

  // supports [[component-id]] style links inside free text -> pill (best effort, ignores unmatched)
  function linkify(str) {
    return str.replace(/\[\[([a-z0-9-]+)\]\]/gi, (m, id) => {
      const c = byId.get(id);
      if (!c) return m.replace(/\[\[|\]\]/g, "");
      return `<a href="#/component/${id}">${escapeHtml(c.name)}</a>`;
    });
  }

  function communicationCard(component) {
    const outbound = component.communication || [];
    const inboundFromOthers = ARCH.components
      .filter((c) => (c.communication || []).some((comm) => comm.with === component.id))
      .flatMap((c) => (c.communication || []).filter((comm) => comm.with === component.id).map((comm) => ({ ...comm, from: c.id, direction: "inbound-actual" })));

    const rows = [];
    outbound.forEach((comm) => {
      const target = byId.get(comm.with);
      rows.push({ label: target ? target.name : comm.with, dir: comm.direction === "inbound" ? "Inbound" : "Outbound", proto: comm.protocol, desc: comm.description, targetId: comm.with });
    });

    if (rows.length === 0) return "";
    return `<div class="detail-card detail-card--wide">
      <h2>Communication Flow</h2>
      <ul class="comm-list">
        ${rows
          .map(
            (r) => `<li class="comm-item">
              <span class="comm-item__dir comm-item__dir--${r.dir === "Inbound" ? "inbound" : "outbound"}">${r.dir}</span>
              <a href="#/component/${r.targetId}">${escapeHtml(r.label)}</a>
              <span class="comm-item__proto">${escapeHtml(r.proto || "")}</span>
              <span>${escapeHtml(r.desc || "")}</span>
            </li>`
          )
          .join("")}
      </ul>
    </div>`;
  }

  function configCard(component) {
    if (!component.configuration || component.configuration.length === 0) return "";
    return `<div class="detail-card detail-card--wide">
      <h2>Configuration</h2>
      <table class="config-table">
        <thead><tr><th>Key</th><th>Value</th></tr></thead>
        <tbody>
          ${component.configuration
            .map((cfg) => `<tr><td><code>${escapeHtml(cfg.key)}</code></td><td>${escapeHtml(cfg.value)}${cfg.note ? ` <span class="empty-note">— ${escapeHtml(cfg.note)}</span>` : ""}</td></tr>`)
            .join("")}
        </tbody>
      </table>
    </div>`;
  }

  function renderDetail(id) {
    const component = byId.get(id);
    if (!component) {
      els.viewDetail.innerHTML = `<p class="empty-note">Unknown component: ${escapeHtml(id)}. <a href="#/">Back home</a></p>`;
      return;
    }
    const layer = layerById.get(component.layerId);
    document.title = `${component.name} — Rasik Architecture Portal`;

    const html = `
      <div class="detail-header">
        <div class="detail-badge" style="--layer-color:${cssHueVar(component.layerId)}">${escapeHtml(component.badge || "•")}</div>
        <div class="detail-titles">
          <h1>${escapeHtml(component.name)}</h1>
          <p class="detail-tagline">${escapeHtml(component.tagline || "")}</p>
          <div class="detail-chips">
            <span class="chip chip--layer" style="--layer-color:${cssHueVar(component.layerId)}">${escapeHtml(layer ? layer.name : "")}</span>
            ${(component.tech || []).map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>
      </div>

      <div class="detail-grid">
        <div class="detail-card detail-card--wide">
          <h2>Overview</h2>
          <p>${linkify(escapeHtml(component.overview || ""))}</p>
        </div>

        ${listCard("Responsibilities", component.responsibilities)}
        ${listCard("Scaling", component.scaling)}
        ${listCard("Security", component.security)}
        ${listCard("Monitoring", component.monitoring)}
        ${listCard("Best Practices", component.bestPractices)}

        <div class="detail-card">
          <h2>Dependencies</h2>
          ${pillLinks(component.dependsOn, "No internal dependencies")}
        </div>
        <div class="detail-card">
          <h2>Used By</h2>
          ${pillLinks(component.usedBy, "Nothing in this portal depends on it directly")}
        </div>

        ${communicationCard(component)}
        ${configCard(component)}

        <div class="detail-card detail-card--wide">
          <h2>Deployment</h2>
          <p>${linkify(escapeHtml(component.deployment || "Not documented."))}</p>
        </div>
      </div>

      <div class="back-row">
        <a class="back-link" href="#/layer/${component.layerId}">&larr; Back to ${escapeHtml(layer ? layer.name : "diagram")}</a>
      </div>
    `;
    els.viewDetail.innerHTML = html;
  }

  // ---------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------
  function searchComponents(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ARCH.components
      .map((c) => {
        const layer = layerById.get(c.layerId);
        const haystack = [c.name, c.tagline, c.badge, layer ? layer.name : "", ...(c.tech || [])].join(" ").toLowerCase();
        const idx = haystack.indexOf(q);
        return { c, score: idx === -1 ? Infinity : idx };
      })
      .filter((r) => r.score !== Infinity)
      .sort((a, b) => a.score - b.score)
      .slice(0, 8)
      .map((r) => r.c);
  }

  let activeResultIndex = -1;

  function renderSearchResults(results) {
    activeResultIndex = -1;
    if (results.length === 0) {
      els.searchResults.innerHTML = `<div class="search-results__empty">No matches</div>`;
      els.searchResults.hidden = false;
      return;
    }
    els.searchResults.innerHTML = results
      .map((c, i) => {
        const layer = layerById.get(c.layerId);
        return `<div class="search-results__item" role="option" data-id="${c.id}" data-index="${i}" style="--layer-color:${cssHueVar(c.layerId)}">
          <span class="search-results__badge">${escapeHtml(c.badge || "•")}</span>
          <span class="search-results__meta">
            <span class="search-results__name">${escapeHtml(c.name)}</span>
            <span class="search-results__layer">${escapeHtml(layer ? layer.name : "")}</span>
          </span>
        </div>`;
      })
      .join("");
    els.searchResults.hidden = false;
  }

  function closeSearch() {
    els.searchResults.hidden = true;
    els.searchResults.innerHTML = "";
  }

  els.searchInput.addEventListener("input", () => {
    const q = els.searchInput.value;
    const results = searchComponents(q);
    if (!q.trim()) { closeSearch(); diagram.clearHighlight(); return; }
    renderSearchResults(results);
    if (!els.viewDiagram.hidden) diagram.highlight(results.map((c) => c.id));
  });

  els.searchResults.addEventListener("click", (e) => {
    const item = e.target.closest(".search-results__item");
    if (!item) return;
    location.hash = `#/component/${item.getAttribute("data-id")}`;
    els.searchInput.value = "";
    closeSearch();
    diagram.clearHighlight();
  });

  els.searchInput.addEventListener("keydown", (e) => {
    const items = [...els.searchResults.querySelectorAll(".search-results__item")];
    if (e.key === "Escape") { closeSearch(); els.searchInput.blur(); diagram.clearHighlight(); return; }
    if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      activeResultIndex = Math.min(items.length - 1, activeResultIndex + 1);
      items.forEach((it, i) => it.classList.toggle("is-active", i === activeResultIndex));
      items[activeResultIndex].scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      activeResultIndex = Math.max(0, activeResultIndex - 1);
      items.forEach((it, i) => it.classList.toggle("is-active", i === activeResultIndex));
      items[activeResultIndex].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      const target = activeResultIndex >= 0 ? items[activeResultIndex] : items[0];
      if (target) {
        location.hash = `#/component/${target.getAttribute("data-id")}`;
        els.searchInput.value = "";
        closeSearch();
        diagram.clearHighlight();
      }
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".topbar__search")) closeSearch();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== els.searchInput && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      els.searchInput.focus();
    }
  });

  // ---------------------------------------------------------------
  // Router
  // ---------------------------------------------------------------
  function showDiagram() {
    els.viewDiagram.hidden = false;
    els.viewDetail.hidden = true;
  }
  function showDetail() {
    els.viewDiagram.hidden = true;
    els.viewDetail.hidden = false;
  }

  function route() {
    const hash = location.hash || "#/";
    const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);

    if (parts[0] === "component" && parts[1]) {
      const component = byId.get(parts[1]);
      showDetail();
      renderDetail(parts[1]);
      setActiveLayerNav(component ? component.layerId : null);
      const layer = component ? layerById.get(component.layerId) : null;
      renderBreadcrumbs([
        { label: "Home", href: "#/" },
        ...(layer ? [{ label: layer.name, href: `#/layer/${layer.id}` }] : []),
        { label: component ? component.name : parts[1] },
      ]);
      document.title = component ? `${component.name} — Rasik Architecture Portal` : "Rasik Architecture Portal";
      return;
    }

    if (parts[0] === "layer" && parts[1]) {
      const layer = layerById.get(parts[1]);
      showDiagram();
      setActiveLayerNav(parts[1]);
      diagram.highlight(ARCH.components.filter((c) => c.layerId === parts[1]).map((c) => c.id));
      diagram.focusLayer(parts[1]);
      renderBreadcrumbs([{ label: "Home", href: "#/" }, { label: layer ? layer.name : parts[1] }]);
      document.title = `${layer ? layer.name : "Layer"} — Rasik Architecture Portal`;
      return;
    }

    // home
    showDiagram();
    setActiveLayerNav(null);
    diagram.clearHighlight();
    renderBreadcrumbs([{ label: "Rasik Architecture" }]);
    document.title = "Rasik — Architecture Portal";
  }

  window.addEventListener("hashchange", route);

  // ---------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------
  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str == null ? "" : String(str);
    return d.innerHTML;
  }

  buildLayerNav();
  route();
})();
