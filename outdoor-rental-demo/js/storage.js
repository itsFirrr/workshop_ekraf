/* =====================================================================
   storage.js — localStorage wrapper + seed data for OUTDOOR RENTAL
   Exposes a global `Store` object used by both app.js and admin.js.
   ===================================================================== */
(function (global) {
  "use strict";

  const KEYS = {
    products: "or_products_v2",
    posts: "or_posts_v1",
    cart: "or_cart_v1",
    auth: "or_auth_v1",
  };

  const CATEGORIES = [
    "Tents & Shelters",
    "Backpacks",
    "Sleeping Systems",
    "Lighting & Navigation",
    "Cooking Gear",
  ];

  /* ---------- Seed: Products ---------- */
  const SEED_PRODUCTS = [
    {
      id: "p-001",
      name: "Trailhead 2-Person Tent",
      category: "Tents & Shelters",
      price: 24,
      stock: 6,
      deposit: 80,
      icon: "⛺",
      image: "https://images.unsplash.com/photo-1601922295720-f9474eb6c944?auto=format&fit=crop&w=900&q=70",
      specs: "3-season, freestanding, 2 doors, 4 lb packed. Seam-sealed and pitched before each rental.",
    },
    {
      id: "p-002",
      name: "Summit 65L Backpack",
      category: "Backpacks",
      price: 14,
      stock: 8,
      deposit: 50,
      icon: "🎒",
      image: "https://images.unsplash.com/photo-1529269293896-9591dcb64ea9?auto=format&fit=crop&w=900&q=70",
      specs: "Men's unisex torso fit, hipbelt pockets, rain cover included. Load-tested to 18 kg.",
    },
    {
      id: "p-003",
      name: "Helix 15°F Down Bag",
      category: "Sleeping Systems",
      price: 18,
      stock: 5,
      deposit: 70,
      icon: "🛌",
      image: "https://images.unsplash.com/photo-1570430877436-255a2c39145c?auto=format&fit=crop&w=900&q=70",
      specs: "850-fill down, mummy cut, compression sack. Laundered and loft-checked after every trip.",
    },
    {
      id: "p-004",
      name: "Lumen 350 Headlamp",
      category: "Lighting & Navigation",
      price: 5,
      stock: 20,
      deposit: 15,
      icon: "🔦",
      image: "https://images.unsplash.com/photo-1467106015942-a0ea2960655a?auto=format&fit=crop&w=900&q=70",
      specs: "350 lumens, red night mode, IPX4. Ships with fresh AAA cells.",
    },
    {
      id: "p-005",
      name: "Trail Compass GP-2",
      category: "Lighting & Navigation",
      price: 4,
      stock: 12,
      deposit: 10,
      icon: "🧭",
      image: "https://images.unsplash.com/photo-1519992599773-1e1d4029929d?auto=format&fit=crop&w=900&q=70",
      specs: "Liquid-filled, declination adjustable, baseplate with romer. Lanyard included.",
    },
    {
      id: "p-006",
      name: "PocketRocket Stove Kit",
      category: "Cooking Gear",
      price: 8,
      stock: 10,
      deposit: 25,
      icon: "🔥",
      image: "https://images.unsplash.com/photo-1716492596319-0b44dcc17848?auto=format&fit=crop&w=900&q=70",
      specs: "Canister stove, 0.75 L pot, windscreen, lighter. Boils 1 L in ~3.5 min.",
    },
    {
      id: "p-007",
      name: "Titanium Cookset",
      category: "Cooking Gear",
      price: 7,
      stock: 7,
      deposit: 30,
      icon: "🍲",
      image: "https://images.unsplash.com/photo-1618470062003-38b43ad8b9f5?auto=format&fit=crop&w=900&q=70",
      specs: "0.9 L + 1.3 L pots, frying pan, two cups. Scrubbed and inspected per rental.",
    },
    {
      id: "p-008",
      name: "Solo Bivy Shelter",
      category: "Tents & Shelters",
      price: 16,
      stock: 4,
      deposit: 60,
      icon: "🛖",
      image: "https://images.unsplash.com/photo-1614615021853-c53cc74169e2?auto=format&fit=crop&w=900&q=70",
      specs: "1-person, 1.8 lb, taped seams. For fast-and-light alpine use.",
    },
    {
      id: "p-009",
      name: "Ridge 45L Day Pack",
      category: "Backpacks",
      price: 9,
      stock: 9,
      deposit: 35,
      icon: "🎒",
      image: "https://images.unsplash.com/photo-1476979735039-2fdea9e9e407?auto=format&fit=crop&w=900&q=70",
      specs: "Day-hike pack, hydration sleeve, hipbelt pockets, rain cover included.",
    },
    {
      id: "p-010",
      name: "Insulated Sleeping Pad",
      category: "Sleeping Systems",
      price: 8,
      stock: 11,
      deposit: 30,
      icon: "🛏️",
      image: "https://images.unsplash.com/photo-1601922295720-f9474eb6c944?auto=format&fit=crop&w=900&q=70",
      specs: "R-value 4.2, inflatable, stuff sack & repair kit included.",
    },
    {
      id: "p-011",
      name: "Compact Camp Lantern",
      category: "Lighting & Navigation",
      price: 6,
      stock: 14,
      deposit: 20,
      icon: "🏮",
      image: "https://images.unsplash.com/photo-1649519605812-400ba1767985?auto=format&fit=crop&w=900&q=70",
      specs: "200 lumen collapsible, USB rechargeable. 8 hr runtime on high.",
    },
    {
      id: "p-012",
      name: "Basecamp 4-Person Tent",
      category: "Tents & Shelters",
      price: 32,
      stock: 3,
      deposit: 110,
      icon: "⛺",
      image: "https://images.unsplash.com/photo-1570430877436-255a2c39145c?auto=format&fit=crop&w=900&q=70",
      specs: "3-season, vertical walls, dual vestibules, 9 lb packed. Family group friendly.",
    },
  ];

  /* ---------- Seed: Posts ---------- */
  const SEED_POSTS = [
    {
      id: "b-001",
      title: "Trail Report: Pine Ridge Loop — clear of snow",
      tag: "Trail Report",
      author: "Maya R.",
      date: "2025-11-28",
      summary:
        "Pine Ridge Loop is clear of snow through the upper meadow as of this weekend. Crampons not needed; microspikes optional above 1500 m.",
      body:
        "Pine Ridge Loop is clear of snow through the upper meadow as of this weekend. Crampons not needed; microspikes optional above 1500 m.\n\nWater sources are flowing at the usual three crossings. The shelter at mile 6 has a new register — please sign in.\n\nIf you're renting a tent this week, the 2-person Trailhead is the right call: bugs are gone, but wind above the treeline can hit 30 km/h in the afternoon.",
    },
    {
      id: "b-002",
      title: "Gear care: how to pack a down bag wet",
      tag: "Gear Care",
      author: "Tom K.",
      date: "2025-11-20",
      summary:
        "Caught in the rain with a down bag? A few field techniques will keep your insulation usable until you're back under cover.",
      body:
        "Caught in the rain with a down bag? A few field techniques will keep your insulation usable until you're back under cover.\n\n1. Never stuff a wet down bag into a compression sack and forget it. Spread it out under a vestibule at the first chance.\n\n2. Body heat helps. Sleep with the bag draped over your quilt or pad so it dries as you rest.\n\n3. When you return it, tell us — we'll run it through our dedicated down laundering cycle at no charge.",
    },
    {
      id: "b-003",
      title: "Seasonal checklist: winter day hikes",
      tag: "Seasonal Checklist",
      author: "Maya R.",
      date: "2025-11-12",
      summary:
        "A short list of what to add to your day pack now that the temps have dropped below freezing at elevation.",
      body:
        "A short list of what to add to your day pack now that the temps have dropped below freezing at elevation.\n\n- Insulated pad (R-value 4+). We rent the Insulated Sleeping Pad for $8/day.\n- Headlamp with fresh cells — days are short.\n- Spare base layer in a dry bag.\n- Thermos for hot drink.\n- Emergency bivy or shelter.\n\nRent the Lumen 350 headlamp and we'll ship it with brand-new AAA cells and a backup pair.",
    },
    {
      id: "b-004",
      title: "Store announcement: extended weekend hours",
      tag: "Store News",
      author: "OUTDOOR RENTAL",
      date: "2025-11-05",
      summary:
        "From December through February we're open Saturdays from 8 AM and Sundays until 4 PM to support early trailhead departures.",
      body:
        "From December through February we're open Saturdays from 8 AM and Sundays until 4 PM to support early trailhead departures.\n\nPickup the afternoon before your trip is still free — just let us know when booking.\n\nWe'll also be running a free gear-fit check every Saturday morning from 8 to 10. Bring your pack in loaded and we'll dial in the fit.",
    },
  ];

  /* ---------- Helpers ---------- */
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      console.warn("storage read failed for", key, e);
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn("storage write failed for", key, e);
      return false;
    }
  }
  function uid(prefix) {
    return (prefix || "id") + "-" + Date.now().toString(36) + "-" +
      Math.random().toString(36).slice(2, 7);
  }

  /* ---------- Public API ---------- */
  const Store = {
    KEYS,
    CATEGORIES,

    /* ----- Products ----- */
    getProducts() { return read(KEYS.products, []); },
    saveProducts(arr) { return write(KEYS.products, arr); },
    getProduct(id) { return this.getProducts().find(p => p.id === id) || null; },
    upsertProduct(obj) {
      const list = this.getProducts();
      if (obj.id) {
        const i = list.findIndex(p => p.id === obj.id);
        if (i >= 0) { list[i] = Object.assign({}, list[i], obj); this.saveProducts(list); return list[i]; }
      }
      obj.id = uid("p");
      list.push(obj);
      this.saveProducts(list);
      return obj;
    },
    deleteProduct(id) {
      const list = this.getProducts().filter(p => p.id !== id);
      this.saveProducts(list);
      // also strip from cart
      const cart = this.getCart().filter(c => c.productId !== id);
      this.saveCart(cart);
    },

    /* ----- Posts ----- */
    getPosts() { return read(KEYS.posts, []); },
    savePosts(arr) { return write(KEYS.posts, arr); },
    getPost(id) { return this.getPosts().find(p => p.id === id) || null; },
    upsertPost(obj) {
      const list = this.getPosts();
      if (obj.id) {
        const i = list.findIndex(p => p.id === obj.id);
        if (i >= 0) { list[i] = Object.assign({}, list[i], obj); this.savePosts(list); return list[i]; }
      }
      obj.id = uid("b");
      list.push(obj);
      this.savePosts(list);
      return obj;
    },
    deletePost(id) {
      const list = this.getPosts().filter(p => p.id !== id);
      this.savePosts(list);
    },

    /* ----- Cart ----- */
    getCart() { return read(KEYS.cart, []); },
    saveCart(arr) { return write(KEYS.cart, arr); },
    addToCart(item) {
      const cart = this.getCart();
      cart.push(item);
      this.saveCart(cart);
      return cart;
    },
    removeFromCart(cartId) {
      const cart = this.getCart().filter(c => c.cartId !== cartId);
      this.saveCart(cart);
      return cart;
    },
    clearCart() { this.saveCart([]); },

    /* ----- Auth (DEMO ONLY) ----- */
    isAuthed() {
      const a = read(KEYS.auth, null);
      if (!a) return false;
      return a.expires > Date.now();
    },
    login(user, pass) {
      // DEMO credentials — see README disclaimer
      if (user === "admin" && pass === "demo1234") {
        write(KEYS.auth, { user: "admin", expires: Date.now() + 1000 * 60 * 60 * 8 });
        return true;
      }
      return false;
    },
    logout() { localStorage.removeItem(KEYS.auth); },

    /* ----- Seed / reset ----- */
    seedIfEmpty() {
      if (this.getProducts().length === 0) this.saveProducts(SEED_PRODUCTS.slice());
      if (this.getPosts().length === 0) this.savePosts(SEED_POSTS.slice());
    },
    resetToSeed() {
      this.saveProducts(SEED_PRODUCTS.slice());
      this.savePosts(SEED_POSTS.slice());
      this.clearCart();
    },
  };

  global.Store = Store;
})(window);
