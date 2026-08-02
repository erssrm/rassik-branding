/**
 * Rasik Architecture Portal — SVG diagram renderer with custom pan/zoom.
 * No external dependencies: layout, bezier edges, and pan/zoom are all
 * hand-rolled so the portal has zero build step and works offline.
 */
(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  const NODE_W = 176;
  const NODE_H = 74;
  const GAP_X = 22;
  const BAND_PAD_TOP = 46;
  const BAND_PAD_BOTTOM = 22;
  const BAND_GAP = 30;
  const SIDE_MARGIN = 48;
  const CONTENT_WIDTH = 1040;
  const CROSS_DIVIDER_GAP = 46;

  function el(tag, attrs, children) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (children) children.forEach((c) => c && node.appendChild(c));
    return node;
  }

  function text(tag, attrs, str) {
    const t = el(tag, attrs);
    t.textContent = str;
    return t;
  }

  // ------------------------------------------------------------------
  // Layout
  // ------------------------------------------------------------------
  function layout(data) {
    const layers = [...data.layers].sort((a, b) => a.order - b.order);
    const nodesById = new Map();
    const layoutLayers = [];
    let y = 40;
    let firstCross = true;

    layers.forEach((layer) => {
      if (layer.lane === "cross" && firstCross) {
        firstCross = false;
        y += CROSS_DIVIDER_GAP;
        layoutLayers.push({ divider: true, y: y - CROSS_DIVIDER_GAP / 2 });
      }
      const comps = data.components.filter((c) => c.layerId === layer.id);
      const rowWidth = comps.length * NODE_W + Math.max(0, comps.length - 1) * GAP_X;
      const startX = (CONTENT_WIDTH - rowWidth) / 2;
      const bandTop = y;
      const bandHeight = BAND_PAD_TOP + NODE_H + BAND_PAD_BOTTOM;

      comps.forEach((c, i) => {
        const nx = startX + i * (NODE_W + GAP_X);
        const ny = bandTop + BAND_PAD_TOP;
        const laidOut = { ...c, x: nx, y: ny, w: NODE_W, h: NODE_H, layer };
        nodesById.set(c.id, laidOut);
      });

      layoutLayers.push({
        ...layer,
        x: SIDE_MARGIN,
        y: bandTop,
        w: CONTENT_WIDTH - SIDE_MARGIN * 2,
        h: bandHeight,
        componentIds: comps.map((c) => c.id),
      });

      y = bandTop + bandHeight + BAND_GAP;
    });

    const contentHeight = y - BAND_GAP + 40;

    const edges = data.connections
      .map((conn) => {
        const a = nodesById.get(conn.from);
        const b = nodesById.get(conn.to);
        if (!a || !b) return null;
        let p1, p2;
        if (a.y <= b.y) {
          p1 = { x: a.x + a.w / 2, y: a.y + a.h };
          p2 = { x: b.x + b.w / 2, y: b.y };
        } else {
          p1 = { x: a.x + a.w / 2, y: a.y };
          p2 = { x: b.x + b.w / 2, y: b.y + b.h };
        }
        const dy = p2.y - p1.y;
        const c1 = { x: p1.x, y: p1.y + dy * 0.5 };
        const c2 = { x: p2.x, y: p2.y - dy * 0.5 };
        const d = `M ${p1.x} ${p1.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
        return {
          ...conn,
          d,
          mid: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
        };
      })
      .filter(Boolean);

    return { layers: layoutLayers, nodesById, edges, contentWidth: CONTENT_WIDTH, contentHeight };
  }

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------
  function render(svg, data, opts) {
    opts = opts || {};
    const { layers, nodesById, edges, contentWidth, contentHeight } = layout(data);

    svg.innerHTML = "";
    const viewportG = el("g", { id: "viewport-g" });
    const bandsG = el("g", { class: "bands-layer" });
    const edgesG = el("g", { class: "edges-layer" });
    const nodesG = el("g", { class: "nodes-layer" });
    viewportG.append(bandsG, edgesG, nodesG);
    svg.appendChild(viewportG);

    // arrow marker defs
    const defs = el("defs");
    ["request", "data", "observability", "deploy"].forEach((type) => {
      const marker = el("marker", {
        id: `arrow-${type}`,
        viewBox: "0 0 10 10",
        refX: "8",
        refY: "5",
        markerWidth: "7",
        markerHeight: "7",
        orient: "auto-start-reverse",
      });
      marker.appendChild(el("path", { d: "M0,0 L10,5 L0,10 z", class: `edge-path--${type}`, style: "fill:currentColor" }));
      defs.appendChild(marker);
    });
    svg.appendChild(defs);

    // ---- layer bands ----
    layers.forEach((layer) => {
      if (layer.divider) {
        const g = el("g", { class: "cross-divider" });
        g.appendChild(
          el("line", {
            x1: SIDE_MARGIN,
            x2: contentWidth - SIDE_MARGIN,
            y1: layer.y,
            y2: layer.y,
            stroke: "hsl(var(--outline-variant))",
            "stroke-width": 1,
          })
        );
        g.appendChild(
          text(
            "text",
            { x: contentWidth / 2, y: layer.y + 4, "text-anchor": "middle", class: "layer-band__desc", style: "font-weight:700;letter-spacing:.08em" },
            "CROSS-CUTTING CONCERNS"
          )
        );
        bandsG.appendChild(g);
        return;
      }
      const g = el("g", {
        class: "layer-band",
        "data-layer-id": layer.id,
        style: `--layer-color: var(--hue-${cssHue(layer.id)})`,
      });
      g.appendChild(el("rect", { x: layer.x, y: layer.y, width: layer.w, height: layer.h, rx: 14, class: "layer-band__rect" }));
      g.appendChild(text("text", { x: layer.x + 18, y: layer.y + 24, class: "layer-band__label" }, layer.name));
      g.appendChild(text("text", { x: layer.x + 18, y: layer.y + 38, class: "layer-band__desc" }, truncate(layer.description, 92)));
      bandsG.appendChild(g);
    });

    // ---- edges ----
    edges.forEach((edge) => {
      const group = el("g", { class: "edge-group", "data-from": edge.from, "data-to": edge.to });
      group.appendChild(el("path", { d: edge.d, class: `edge-path edge-path--${edge.type}`, "marker-end": `url(#arrow-${edge.type})` }));
      if (edge.label) {
        const labelW = Math.min(220, edge.label.length * 5.4 + 12);
        group.appendChild(
          el("rect", {
            x: edge.mid.x - labelW / 2,
            y: edge.mid.y - 9,
            width: labelW,
            height: 14,
            rx: 4,
            class: "edge-label-bg",
          })
        );
        group.appendChild(text("text", { x: edge.mid.x, y: edge.mid.y + 2, "text-anchor": "middle", class: "edge-label" }, edge.label));
      }
      edgesG.appendChild(group);
    });

    // ---- nodes ----
    nodesById.forEach((node) => {
      const layerColorVar = `--layer-color: var(--hue-${cssHue(node.layerId)})`;
      const g = el("g", {
        class: "node",
        "data-id": node.id,
        "data-layer-id": node.layerId,
        style: layerColorVar,
        transform: `translate(${node.x},${node.y})`,
        tabindex: "0",
        role: "button",
        "aria-label": `${node.name}: ${node.tagline}`,
      });
      g.appendChild(el("rect", { class: "node__rect", width: node.w, height: node.h, rx: 12 }));
      g.appendChild(el("circle", { class: "node__badge-bg", cx: 22, cy: 22, r: 14 }));
      g.appendChild(text("text", { class: "node__badge-text", x: 22, y: 25.5, "text-anchor": "middle" }, node.badge || "•"));
      g.appendChild(text("text", { class: "node__name", x: 44, y: 20 }, truncate(node.name, 20)));
      g.appendChild(wrapText(node.tagline, 44, 34, node.w - 54, 2));
      nodesG.appendChild(g);
    });

    // ------------------------------------------------------------------
    // Pan / zoom
    // ------------------------------------------------------------------
    let k = 1, tx = 0, ty = 0;
    let dragging = false, dragMoved = false, sx = 0, sy = 0, startTx = 0, startTy = 0;
    let pinchStartDist = null, pinchStartK = 1;

    function apply() {
      viewportG.setAttribute("transform", `translate(${tx},${ty}) scale(${k})`);
    }

    function fit() {
      const rect = svg.parentElement.getBoundingClientRect();
      const scale = Math.min((rect.width - 60) / contentWidth, (rect.height - 40) / contentHeight, 1.05);
      k = Math.max(scale, 0.32);
      tx = (rect.width - contentWidth * k) / 2;
      ty = 24;
      apply();
    }

    function clientToLocal(clientX, clientY) {
      const rect = svg.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function zoomAt(clientX, clientY, factor) {
      const p = clientToLocal(clientX, clientY);
      const newK = Math.min(2.4, Math.max(0.25, k * factor));
      const wx = (p.x - tx) / k;
      const wy = (p.y - ty) / k;
      tx = p.x - wx * newK;
      ty = p.y - wy * newK;
      k = newK;
      apply();
    }

    const viewportEl = svg.parentElement;

    viewportEl.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.0016);
      zoomAt(e.clientX, e.clientY, factor);
    }, { passive: false });

    viewportEl.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      dragging = true; dragMoved = false;
      sx = e.clientX; sy = e.clientY; startTx = tx; startTy = ty;
      viewportEl.classList.add("is-panning");
    });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
      tx = startTx + dx; ty = startTy + dy;
      apply();
    });
    window.addEventListener("mouseup", () => {
      dragging = false;
      viewportEl.classList.remove("is-panning");
    });

    // touch: single-finger pan, two-finger pinch zoom
    viewportEl.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        dragging = true; dragMoved = false;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; startTx = tx; startTy = ty;
      } else if (e.touches.length === 2) {
        dragging = false;
        pinchStartDist = touchDist(e.touches);
        pinchStartK = k;
      }
    }, { passive: true });
    viewportEl.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && dragging) {
        const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
        tx = startTx + dx; ty = startTy + dy;
        apply();
      } else if (e.touches.length === 2 && pinchStartDist) {
        e.preventDefault();
        const dist = touchDist(e.touches);
        const factor = dist / pinchStartDist;
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        k = pinchStartK; // reset then zoomAt computes relative to current k
        zoomAt(cx, cy, factor);
      }
    }, { passive: false });
    viewportEl.addEventListener("touchend", () => { dragging = false; pinchStartDist = null; });

    function touchDist(touches) {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.hypot(dx, dy);
    }

    // click / keyboard activation on nodes
    svg.addEventListener("click", (e) => {
      const nodeEl = e.target.closest(".node");
      if (!nodeEl || dragMoved) return;
      const id = nodeEl.getAttribute("data-id");
      if (opts.onNodeClick) opts.onNodeClick(id);
    });
    svg.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const nodeEl = e.target.closest(".node");
      if (!nodeEl) return;
      e.preventDefault();
      if (opts.onNodeClick) opts.onNodeClick(nodeEl.getAttribute("data-id"));
    });

    // hover tooltip
    const tooltip = document.getElementById("tooltip");
    svg.addEventListener("mousemove", (e) => {
      const nodeEl = e.target.closest(".node");
      if (!nodeEl) { tooltip.hidden = true; return; }
      const node = nodesById.get(nodeEl.getAttribute("data-id"));
      if (!node) return;
      tooltip.hidden = false;
      tooltip.innerHTML = `<strong>${escapeHtml(node.name)}</strong><span>${escapeHtml(node.tagline)}</span>`;
      const pad = 16;
      let left = e.clientX + pad, top = e.clientY + pad;
      tooltip.style.left = left + "px";
      tooltip.style.top = top + "px";
    });
    svg.addEventListener("mouseleave", () => { tooltip.hidden = true; });

    fit();
    window.addEventListener("resize", fit);

    return {
      svg,
      fit,
      zoomIn: () => {
        const r = svg.getBoundingClientRect();
        zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.25);
      },
      zoomOut: () => {
        const r = svg.getBoundingClientRect();
        zoomAt(r.left + r.width / 2, r.top + r.height / 2, 0.8);
      },
      reset: fit,
      focusLayer: (layerId) => {
        const layer = layers.find((l) => l.id === layerId);
        if (!layer) return;
        const rect = svg.parentElement.getBoundingClientRect();
        k = Math.min(1, k || 0.85);
        tx = (rect.width - contentWidth * k) / 2;
        ty = rect.height / 2 - (layer.y + layer.h / 2) * k;
        apply();
      },
      highlight: (ids) => {
        const idSet = new Set(ids);
        nodesG.querySelectorAll(".node").forEach((n) => {
          const match = idSet.size === 0 || idSet.has(n.getAttribute("data-id"));
          n.classList.toggle("is-dimmed", idSet.size > 0 && !match);
          n.classList.toggle("is-match", idSet.size > 0 && match);
        });
        edgesG.querySelectorAll(".edge-group").forEach((g) => {
          if (idSet.size === 0) { g.classList.remove("is-dimmed"); return; }
          const from = g.getAttribute("data-from"), to = g.getAttribute("data-to");
          g.classList.toggle("is-dimmed", !(idSet.has(from) && idSet.has(to)));
        });
      },
      clearHighlight() {
        this.highlight([]);
      },
    };
  }

  function cssHue(layerId) {
    const map = {
      external: "external", "client-apps": "client", "shared-packages": "shared",
      "networking-edge": "edge", "security-identity": "security", "backend-services": "backend",
      "data-access": "data-access", "database-search": "db", "object-storage": "storage",
      observability: "observability", "containers-hosting": "containers", cicd: "cicd",
    };
    return map[layerId] || "client";
  }

  function truncate(str, max) {
    if (!str) return "";
    return str.length > max ? str.slice(0, max - 1) + "…" : str;
  }

  function wrapText(str, x, y, maxWidth, maxLines) {
    const g = el("text", { class: "node__tagline", x, y });
    const words = (str || "").split(" ");
    const approxCharW = 5.1;
    const maxChars = Math.floor(maxWidth / approxCharW);
    let lines = [], current = "";
    words.forEach((w) => {
      const test = current ? current + " " + w : w;
      if (test.length > maxChars && current) { lines.push(current); current = w; } else { current = test; }
    });
    if (current) lines.push(current);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,3}$/, "") + "…";
    }
    lines.forEach((line, i) => {
      g.appendChild(el("tspan", { x, dy: i === 0 ? 0 : 12 }, [])).textContent = line;
    });
    return g;
  }

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }

  window.RasikDiagram = { render, layout };
})();
