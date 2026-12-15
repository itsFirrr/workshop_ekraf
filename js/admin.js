/* =====================================================================
   admin.js — admin dashboard logic for OUTDOOR RENTAL
   Depends on: storage.js (global Store)
   Demo-only authentication. See README for disclaimer.
   ===================================================================== */
(function () {
  "use strict";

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
  function toast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* Seed data on first load so admin has something to show */
  Store.seedIfEmpty();

  /* =====================================================
     AUTH GATE — login lives on ./login.html now.
     If not authed, redirect there immediately.
     ===================================================== */
  if (!Store.isAuthed()) {
    window.location.replace("./login.html");
    return;
  }

  const logoutBtn = $("#logoutBtn");
  const logoutBtn2 = $("#logoutBtn2");

  function doLogout() {
    Store.logout();
    toast("Signed out — redirecting to login…");
    setTimeout(() => { window.location.href = "./login.html"; }, 350);
  }
  if (logoutBtn)  logoutBtn.addEventListener("click", doLogout);
  if (logoutBtn2) logoutBtn2.addEventListener("click", doLogout);

  // Initial render happens at the end of this IIFE (after all
  // `let`/`const` declarations are initialized) to avoid TDZ errors.

  /* =====================================================
     SIDEBAR NAV (replaces the old tab bar)
     ===================================================== */
  $$(".sidebar-item").forEach(tab => {
    tab.addEventListener("click", () => {
      $$(".sidebar-item").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const target = tab.dataset.tab;
      $$(".tab-pane").forEach(p => { p.hidden = (p.id !== "pane-" + target); });
      // Update the topbar title to match the active section
      const titleEl = $("#dashboardTitle");
      if (titleEl) {
        titleEl.textContent = target === "posts" ? "Manage microblog posts" : "Manage gear & posts";
      }
    });
  });

  /* =====================================================
     DASHBOARD FOOTER — year + footer links
     ===================================================== */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  const footerResetLink = $("#footerResetLink");
  if (footerResetLink) {
    footerResetLink.addEventListener("click", e => {
      e.preventDefault();
      $("#restoreSeedBtn").click();
    });
  }
  const footerLogoutLink = $("#footerLogoutLink");
  if (footerLogoutLink) {
    footerLogoutLink.addEventListener("click", e => {
      e.preventDefault();
      doLogout();
    });
  }

  /* =====================================================
     PRODUCTS CRUD
     ===================================================== */
  const prodBody = $("#adminProdBody");
  const prodEmpty = $("#adminProdEmpty");
  const prodSearch = $("#adminProdSearch");
  const prodCat = $("#adminProdCat");
  const productModal = $("#productModal");
  const productForm = $("#productForm");
  const productModalTitle = $("#productModalTitle");

  // Populate category dropdowns
  Store.CATEGORIES.forEach(c => {
    prodCat.appendChild(el("option", { value: c }, c));
    $("#productCategory").appendChild(el("option", { value: c }, c));
  });

  let prodFilter = { q: "", cat: "all" };
  prodSearch.addEventListener("input", e => { prodFilter.q = e.target.value.trim(); renderProducts(); });
  prodCat.addEventListener("change", e => { prodFilter.cat = e.target.value; renderProducts(); });

  function renderProducts() {
    updateStats();
    let list = Store.getProducts();
    if (prodFilter.cat !== "all") list = list.filter(p => p.category === prodFilter.cat);
    if (prodFilter.q) {
      const q = prodFilter.q.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.specs || "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => a.name.localeCompare(b.name));
    prodBody.innerHTML = "";
    if (!list.length) { prodEmpty.hidden = false; return; }
    prodEmpty.hidden = true;
    list.forEach(p => prodBody.appendChild(productRow(p)));
  }

  function productRow(p) {
    const no = String(p.id).replace(/^p-/, "").padStart(3, "0");
    const thumb = el("div", { class: "row-thumb" }, el("span", {}, no));
    if (p.image) thumb.appendChild(el("img", { src: p.image, alt: "", loading: "lazy", onerror: function () { this.remove(); } }));
    const low = p.stock <= 4;
    return el("tr", {},
      el("td", {},
        el("div", { class: "row-item" },
          thumb,
          el("div", { class: "row-item-text" },
            el("strong", {}, p.name),
            el("div", { class: "row-sub" }, (p.specs || "").slice(0, 70) + ((p.specs || "").length > 70 ? "…" : "")),
          ),
        ),
      ),
      el("td", {}, el("span", { class: "chip" }, p.category)),
      el("td", { class: "num" }, fmtMoney(p.price)),
      el("td", { class: "num" }, el("span", { class: "stock" + (low ? " low" : "") }, String(p.stock))),
      el("td", { class: "num" }, fmtMoney(p.deposit)),
      el("td", { class: "act" },
        el("div", { class: "row-actions" },
          el("button", { class: "edit", onclick: () => openProductEditor(p.id) }, "Edit"),
          el("button", { class: "del", onclick: () => confirmDelete("Delete product?", `“${p.name}” will be removed from inventory.`, () => { Store.deleteProduct(p.id); renderProducts(); toast("Product deleted."); }) }, "Delete"),
        ),
      ),
    );
  }

  function updateStats() {
    const prods = Store.getProducts();
    const posts = Store.getPosts();
    const units = prods.reduce((a, p) => a + (Number(p.stock) || 0), 0);
    const avg = (k) => prods.length ? prods.reduce((a, p) => a + (Number(p[k]) || 0), 0) / prods.length : 0;
    const set = (id, v) => { const n = $(id); if (n) n.textContent = v; };
    set("#statProducts", String(prods.length));
    set("#statCats", new Set(prods.map(p => p.category)).size + " categories");
    set("#statUnits", String(units));
    set("#statLow", prods.filter(p => p.stock <= 4).length + " low stock");
    set("#statRate", "$" + avg("price").toFixed(0));
    set("#statDeposit", "avg. deposit $" + avg("deposit").toFixed(0));
    set("#statPosts", String(posts.length));
  }

  $("#newProductBtn").addEventListener("click", () => openProductEditor(null));

  function openProductEditor(id) {
    productForm.reset();
    $("#productId").value = "";
    if (id) {
      const p = Store.getProduct(id);
      if (!p) return;
      productModalTitle.textContent = "Edit product";
      $("#productId").value = p.id;
      $("#productName").value = p.name;
      $("#productCategory").value = p.category;
      $("#productIcon").value = p.icon || "";
      $("#productPrice").value = p.price;
      $("#productStock").value = p.stock;
      $("#productDeposit").value = p.deposit;
      $("#productImage").value = p.image || "";
      $("#productSpecs").value = p.specs || "";
    } else {
      productModalTitle.textContent = "New product";
      $("#productCategory").value = Store.CATEGORIES[0];
      $("#productIcon").value = "🏕️";
      $("#productPrice").value = "10";
      $("#productStock").value = "1";
      $("#productDeposit").value = "20";
    }
    productModal.setAttribute("aria-hidden", "false");
  }
  $("#productClose").addEventListener("click", () => productModal.setAttribute("aria-hidden", "true"));
  $("#productCancel").addEventListener("click", () => productModal.setAttribute("aria-hidden", "true"));
  productModal.addEventListener("click", e => { if (e.target === productModal) productModal.setAttribute("aria-hidden", "true"); });

  productForm.addEventListener("submit", e => {
    e.preventDefault();
    const obj = {
      id: $("#productId").value || undefined,
      name: $("#productName").value.trim(),
      category: $("#productCategory").value,
      icon: $("#productIcon").value.trim() || "🏕️",
      price: parseFloat($("#productPrice").value) || 0,
      stock: parseInt($("#productStock").value, 10) || 0,
      deposit: parseFloat($("#productDeposit").value) || 0,
      image: $("#productImage").value.trim(),
      specs: $("#productSpecs").value.trim(),
    };
    if (!obj.name) { toast("Name is required."); return; }
    Store.upsertProduct(obj);
    productModal.setAttribute("aria-hidden", "true");
    renderProducts();
    toast(id ? "Product updated." : "Product created.");
  });

  /* =====================================================
     POSTS CRUD
     ===================================================== */
  const postBody = $("#adminPostBody");
  const postEmpty = $("#adminPostEmpty");
  const postSearch = $("#adminPostSearch");
  const postModal = $("#postModal");
  const postForm = $("#postForm");
  const postModalTitle = $("#postModalTitle");

  let postFilter = { q: "" };
  postSearch.addEventListener("input", e => { postFilter.q = e.target.value.trim(); renderPosts(); });

  function renderPosts() {
    updateStats();
    let list = Store.getPosts();
    if (postFilter.q) {
      const q = postFilter.q.toLowerCase();
      list = list.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        (p.summary || "").toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => (a.date < b.date ? 1 : -1));
    postBody.innerHTML = "";
    if (!list.length) { postEmpty.hidden = false; return; }
    postEmpty.hidden = true;
    list.forEach(p => postBody.appendChild(postRow(p)));
  }

  function postRow(p) {
    return el("tr", {},
      el("td", {}, el("strong", {}, p.title),
        el("div", { class: "row-sub" }, (p.summary || "").slice(0, 90) + ((p.summary||"").length > 90 ? "…" : ""))),
      el("td", {}, el("span", { class: "chip" }, p.tag)),
      el("td", {}, p.author),
      el("td", { class: "mono" }, p.date),
      el("td", { class: "act" },
        el("div", { class: "row-actions" },
          el("button", { class: "edit", onclick: () => openPostEditor(p.id) }, "Edit"),
          el("button", { class: "del", onclick: () => confirmDelete("Delete post?", `“${p.title}” will be permanently removed.`, () => { Store.deletePost(p.id); renderPosts(); toast("Post deleted."); }) }, "Delete"),
        ),
      ),
    );
  }

  $("#newPostBtn").addEventListener("click", () => openPostEditor(null));

  function openPostEditor(id) {
    postForm.reset();
    $("#postId").value = "";
    if (id) {
      const p = Store.getPost(id);
      if (!p) return;
      postModalTitle.textContent = "Edit post";
      $("#postId").value = p.id;
      $("#postTitle").value = p.title;
      $("#postTag").value = p.tag;
      $("#postAuthor").value = p.author;
      $("#postDate").value = p.date;
      $("#postSummary").value = p.summary || "";
      $("#postBody").value = p.body || "";
    } else {
      postModalTitle.textContent = "New post";
      $("#postDate").value = new Date().toISOString().slice(0, 10);
      $("#postAuthor").value = "Staff";
      $("#postTag").value = "Store News";
    }
    postModal.setAttribute("aria-hidden", "false");
  }
  $("#postClose").addEventListener("click", () => postModal.setAttribute("aria-hidden", "true"));
  $("#postCancel").addEventListener("click", () => postModal.setAttribute("aria-hidden", "true"));
  postModal.addEventListener("click", e => { if (e.target === postModal) postModal.setAttribute("aria-hidden", "true"); });

  postForm.addEventListener("submit", e => {
    e.preventDefault();
    const obj = {
      id: $("#postId").value || undefined,
      title: $("#postTitle").value.trim(),
      tag: $("#postTag").value.trim(),
      author: $("#postAuthor").value.trim(),
      date: $("#postDate").value,
      summary: $("#postSummary").value.trim(),
      body: $("#postBody").value,
    };
    if (!obj.title) { toast("Title is required."); return; }
    Store.upsertPost(obj);
    postModal.setAttribute("aria-hidden", "true");
    renderPosts();
    toast(id ? "Post updated." : "Post created.");
  });

  /* =====================================================
     CONFIRM MODAL
     ===================================================== */
  const confirmModal = $("#confirmModal");
  let confirmCallback = null;
  function confirmDelete(title, message, onOk) {
    $("#confirmTitle").textContent = title;
    $("#confirmMessage").textContent = message;
    confirmCallback = onOk;
    confirmModal.setAttribute("aria-hidden", "false");
  }
  $("#confirmCancel").addEventListener("click", () => { confirmModal.setAttribute("aria-hidden", "true"); confirmCallback = null; });
  $("#confirmOk").addEventListener("click", () => {
    confirmModal.setAttribute("aria-hidden", "true");
    if (typeof confirmCallback === "function") confirmCallback();
    confirmCallback = null;
  });
  confirmModal.addEventListener("click", e => { if (e.target === confirmModal) { confirmModal.setAttribute("aria-hidden", "true"); confirmCallback = null; } });

  /* =====================================================
     RESTORE SEED
     ===================================================== */
  $("#restoreSeedBtn").addEventListener("click", () => {
    confirmDelete(
      "Restore demo data?",
      "All current products and posts will be replaced with the default seed set. This cannot be undone.",
      () => { Store.resetToSeed(); renderProducts(); renderPosts(); toast("Demo data restored."); }
    );
  });

  /* =====================================================
     ESC + INIT
     ===================================================== */
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    [productModal, postModal, confirmModal].forEach(m => m.setAttribute("aria-hidden", "true"));
  });

  // Initial render — done last so all `let`/`const` (e.g. prodFilter,
  // postFilter) are initialized before renderProducts/renderPosts read them.
  renderProducts();
  renderPosts();
})();
