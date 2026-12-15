/* =====================================================================
   app.js — public landing page logic for OUTDOOR RENTAL
   Depends on: storage.js (global Store)
   ===================================================================== */
(function () {
  "use strict";

  // Seed demo data on first load
  Store.seedIfEmpty();

  /* ---------- small DOM helpers ---------- */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const el = (tag, attrs, ...kids) => {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null && attrs[k] !== false) n.setAttribute(k, attrs[k]);
    }
    for (const kid of kids.flat()) {
      if (kid == null) continue;
      n.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
    }
    return n;
  };
  const fmtMoney = (n) => "$" + Number(n || 0).toFixed(2);
  const fmtDate = (s) => {
    try {
      const d = new Date(s + "T00:00:00");
      return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    } catch { return s; }
  };
  function toast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------- Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* =====================================================
     GEAR SHOWCASE
     ===================================================== */
  const gearGrid = $("#gearGrid");
  const gearEmpty = $("#gearEmpty");
  const searchInput = $("#gearSearch");
  const catSelect = $("#gearCategory");
  const sortSelect = $("#gearSort");
  const resetBtn = $("#gearReset");

  // Populate categories
  Store.CATEGORIES.forEach(c => {
    const opt = el("option", { value: c }, c);
    catSelect.appendChild(opt);
  });

  let state = { q: "", cat: "all", sort: "name-asc" };

  function applyFilters() {
    let list = Store.getProducts();
    if (state.cat !== "all") list = list.filter(p => p.category === state.cat);
    if (state.q) {
      const q = state.q.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.specs || "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    switch (state.sort) {
      case "name-asc": list.sort((a, b) => a.name.localeCompare(b.name)); break;
      case "name-desc": list.sort((a, b) => b.name.localeCompare(a.name)); break;
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "stock-desc": list.sort((a, b) => b.stock - a.stock); break;
    }
    renderGear(list);
  }

  function renderGear(list) {
    gearGrid.innerHTML = "";
    if (!list.length) { gearEmpty.hidden = false; return; }
    gearEmpty.hidden = true;
    list.forEach(p => gearGrid.appendChild(gearCard(p)));
  }

  const itemNo = (id) => String(id || "").replace(/^p-/, "").padStart(3, "0");
  const catCode = (c) => String(c || "Gear").split(/[ &]/)[0].toUpperCase();

  function gearCard(p) {
    const out = p.stock <= 0;
    const thumb = el("div", { class: "gear-thumb" });
    const fallback = el("span", { class: "gear-fallback", "aria-hidden": "true" }, catCode(p.category));
    thumb.appendChild(fallback);
    if (p.image) {
      thumb.appendChild(el("img", {
        src: p.image, alt: p.name, loading: "lazy",
        onerror: function () { this.remove(); },
      }));
    }
    thumb.appendChild(el("span", { class: "gear-no" }, "No. " + itemNo(p.id)));
    thumb.appendChild(el("span", { class: "gear-stock-badge" + (out ? " out" : "") }, out ? "Out" : `${p.stock} in stock`));

    return el("article", { class: "gear-card" },
      thumb,
      el("div", { class: "gear-body" },
        el("p", { class: "gear-cat" }, p.category),
        el("h3", { class: "gear-name" }, p.name),
        el("p", { class: "gear-specs" }, p.specs || "—"),
        el("div", { class: "gear-foot" },
          el("div", { class: "gear-price" },
            el("span", { class: "amt" }, fmtMoney(p.price)),
            el("span", { class: "unit" }, "/ day"),
          ),
          el("p", { class: "gear-deposit" }, `Deposit ${fmtMoney(p.deposit)}`),
        ),
        el("div", { class: "gear-actions" },
          el("button", {
            class: "btn btn-primary",
            disabled: out,
            onclick: () => openRentDrawer(p.id),
          }, out ? "Unavailable" : "Add to booking"),
        ),
      ),
    );
  }

  searchInput.addEventListener("input", e => { state.q = e.target.value.trim(); applyFilters(); });
  catSelect.addEventListener("change", e => { state.cat = e.target.value; applyFilters(); });
  sortSelect.addEventListener("change", e => { state.sort = e.target.value; applyFilters(); });
  resetBtn.addEventListener("click", () => {
    state = { q: "", cat: "all", sort: "name-asc" };
    searchInput.value = ""; catSelect.value = "all"; sortSelect.value = "name-asc";
    applyFilters();
  });

  /* =====================================================
     RENT DRAWER (booking estimator)
     ===================================================== */
  const rentDrawer = $("#rentDrawer");
  const rentTitle = $("#rentDrawerTitle");
  const rentBody = $("#rentDrawerBody");

  function openDrawer(node) { node.setAttribute("aria-hidden", "false"); }
  function closeDrawer(node) { node.setAttribute("aria-hidden", "true"); }

  function openRentDrawer(productId) {
    const p = Store.getProduct(productId);
    if (!p) return;
    rentTitle.textContent = "Reserve · " + p.name;
    rentBody.innerHTML = "";

    const today = new Date().toISOString().slice(0, 10);
    const startInput = el("input", { type: "date", id: "rdStart", value: today, min: today });
    const endInput = el("input", { type: "date", id: "rdEnd", value: today, min: today });
    const qtyInput = el("input", { type: "number", id: "rdQty", value: "1", min: "1", max: String(p.stock) });
    const out = el("div", { id: "rdOut", class: "rent-summary" });

    function recalc() {
      const s = startInput.value, e = endInput.value, q = parseInt(qtyInput.value, 10) || 0;
      if (!s || !e || !q) { out.innerHTML = ""; return; }
      const start = new Date(s + "T00:00:00");
      const end = new Date(e + "T00:00:00");
      const ms = end - start;
      const days = Math.max(1, Math.round(ms / 86400000) + 1);
      if (end < start) {
        out.innerHTML = '<p class="muted">End date must be on or after start date.</p>';
        return;
      }
      if (q > p.stock) {
        out.innerHTML = `<p class="muted">Only ${p.stock} in stock.</p>`;
        return;
      }
      // weekly auto-discount: 4+ days → 15% off
      let sub = days * p.price * q;
      let disc = 0;
      if (days >= 4) { disc = sub * 0.15; }
      const total = sub - disc;
      const deposit = p.deposit * q;
      out.innerHTML = "";
      out.appendChild(el("div", { class: "rent-line" },
        el("span", {}, `${days} day(s) × ${q} item(s)`),
        el("span", {}, fmtMoney(sub)),
      ));
      if (disc > 0) out.appendChild(el("div", { class: "rent-line muted" },
        el("span", {}, "Weekly discount (15%)"),
        el("span", {}, "−" + fmtMoney(disc)),
      ));
      out.appendChild(el("div", { class: "rent-line rent-total" },
        el("span", {}, "Rental total"),
        el("span", {}, fmtMoney(total)),
      ));
      out.appendChild(el("div", { class: "rent-line muted" },
        el("span", {}, "Refundable deposit"),
        el("span", {}, fmtMoney(deposit)),
      ));
      const addBtn = el("button", { class: "btn btn-primary", style: "width:100%;margin-top:16px;" },
        `Add to booking · ${fmtMoney(total)}`);
      addBtn.addEventListener("click", () => {
        Store.addToCart({
          cartId: "c-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          productId: p.id,
          name: p.name,
          code: itemNo(p.id),
          startDate: s,
          endDate: e,
          days,
          qty: q,
          total,
          deposit,
        });
        updateCartCount();
        closeDrawer(rentDrawer);
        toast(`${p.name} added to booking.`);
      });
      out.appendChild(addBtn);
    }
    [startInput, endInput, qtyInput].forEach(i => i.addEventListener("change", recalc));
    recalc();

    rentBody.appendChild(el("div", { class: "rent-product" },
      el("div", { class: "rent-thumb" }, itemNo(p.id)),
      el("div", {},
        el("p", { class: "gear-cat" }, p.category),
        el("p", { class: "muted" }, `${fmtMoney(p.price)}/day · stock ${p.stock} · deposit ${fmtMoney(p.deposit)}`),
      ),
    ));
    rentBody.appendChild(el("div", { class: "rent-fields" },
      el("label", { class: "field" }, el("span", {}, "Start date"), startInput),
      el("label", { class: "field" }, el("span", {}, "End date"), endInput),
      el("label", { class: "field" }, el("span", {}, "Quantity"), qtyInput),
    ));
    rentBody.appendChild(el("hr", { class: "rent-sep" }));
    rentBody.appendChild(out);

    openDrawer(rentDrawer);
  }

  $("#rentClose").addEventListener("click", () => closeDrawer(rentDrawer));
  rentDrawer.addEventListener("click", e => { if (e.target === rentDrawer) closeDrawer(rentDrawer); });

  /* =====================================================
     CART DRAWER
     ===================================================== */
  const cartDrawer = $("#cartDrawer");
  const cartBody = $("#cartBody");
  const cartBtn = $("#cartBtn");
  const cartCount = $("#cartCount");

  function updateCartCount() {
    const c = Store.getCart().length;
    cartCount.textContent = String(c);
  }
  function renderCart() {
    const cart = Store.getCart();
    cartBody.innerHTML = "";
    if (!cart.length) {
      cartBody.appendChild(el("p", { class: "muted" }, "Your booking is empty. Browse the gear showcase to add items."));
      return;
    }
    let grand = 0, deposit = 0;
    cart.forEach(item => {
      grand += item.total;
      deposit += item.deposit;
      cartBody.appendChild(el("div", { class: "cart-row" },
        el("div", { class: "cart-thumb" }, itemNo(item.productId)),
        el("div", { class: "cart-info" },
          el("p", { class: "cart-name" }, item.name),
          el("p", { class: "muted" }, `${item.days}d × ${item.qty} · ${item.startDate} → ${item.endDate}`),
          el("p", {}, fmtMoney(item.total)),
        ),
        el("button", {
          class: "icon-btn",
          "aria-label": "Remove",
          onclick: () => { Store.removeFromCart(item.cartId); updateCartCount(); renderCart(); toast("Removed."); },
        }, "×"),
      ));
    });
    cartBody.appendChild(el("hr", { class: "rent-sep" }));
    cartBody.appendChild(el("div", { class: "rent-line rent-total" },
      el("span", {}, "Estimated total"),
      el("span", {}, fmtMoney(grand)),
    ));
    cartBody.appendChild(el("div", { class: "rent-line muted" },
      el("span", {}, "Refundable deposit due at pickup"),
      el("span", {}, fmtMoney(deposit)),
    ));
    const clearBtn = el("button", { class: "btn btn-secondary", style: "width:100%;margin-top:16px;" }, "Clear booking");
    clearBtn.addEventListener("click", () => { Store.clearCart(); updateCartCount(); renderCart(); toast("Booking cleared."); });
    cartBody.appendChild(clearBtn);
  }
  cartBtn.addEventListener("click", () => { renderCart(); openDrawer(cartDrawer); });
  $("#cartClose").addEventListener("click", () => closeDrawer(cartDrawer));
  cartDrawer.addEventListener("click", e => { if (e.target === cartDrawer) closeDrawer(cartDrawer); });

  /* =====================================================
     MICROBLOG
     ===================================================== */
  const blogGrid = $("#blogGrid");
  const blogEmpty = $("#blogEmpty");
  const postModal = $("#postModal");
  const postReader = $("#postReader");

  function renderBlog() {
    const posts = Store.getPosts().slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    blogGrid.innerHTML = "";
    if (!posts.length) { blogEmpty.hidden = false; return; }
    blogEmpty.hidden = true;
    posts.forEach(p => blogGrid.appendChild(blogCard(p)));
  }
  function blogCard(p) {
    return el("article", {
      class: "blog-card",
      tabindex: "0",
      role: "button",
      onclick: () => openPost(p.id),
      onkeydown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPost(p.id); } },
    },
      el("span", { class: "blog-tag" }, p.tag),
      el("h3", { class: "blog-title" }, p.title),
      el("p", { class: "blog-meta" }, `${p.author} · ${fmtDate(p.date)}`),
      el("p", { class: "blog-summary" }, p.summary),
      el("p", { class: "blog-read" }, "Read full post →"),
    );
  }
  function openPost(id) {
    const p = Store.getPost(id);
    if (!p) return;
    postReader.innerHTML = "";
    postReader.appendChild(el("span", { class: "post-tag" }, p.tag));
    postReader.appendChild(el("h2", {}, p.title));
    postReader.appendChild(el("p", { class: "post-meta" }, `${p.author} · ${fmtDate(p.date)}`));
    // Render paragraphs (split on blank lines)
    const paras = (p.body || "").split(/\n\s*\n/);
    const body = el("div", { class: "post-body" });
    paras.forEach(par => body.appendChild(el("p", {}, par)));
    postReader.appendChild(body);
    postModal.setAttribute("aria-hidden", "false");
  }
  $("#postClose").addEventListener("click", () => postModal.setAttribute("aria-hidden", "true"));
  postModal.addEventListener("click", e => { if (e.target === postModal) postModal.setAttribute("aria-hidden", "true"); });

  /* =====================================================
     RESET DEMO
     ===================================================== */
  const resetLink = $("#resetDemoLink");
  if (resetLink) {
    resetLink.addEventListener("click", e => {
      e.preventDefault();
      if (confirm("Restore demo data? Any custom products and posts will be replaced with the seed set, and your booking cleared.")) {
        Store.resetToSeed();
        updateCartCount();
        applyFilters();
        renderBlog();
        toast("Demo data restored.");
      }
    });
  }

  /* =====================================================
     ESC to close overlays
     ===================================================== */
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    [rentDrawer, cartDrawer].forEach(d => d.setAttribute("aria-hidden", "true"));
    postModal.setAttribute("aria-hidden", "true");
  });

  /* =====================================================
     INIT
     ===================================================== */
  applyFilters();
  renderBlog();
  updateCartCount();
})();
