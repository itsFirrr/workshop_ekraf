/* =====================================================================
   login.js — split-panel login page logic for OUTDOOR RENTAL
   Depends on: storage.js (global Store)
   Demo-only authentication. See README for disclaimer.
   ===================================================================== */
(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);

  function toast(msg) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2400);
  }

  // If already authed, skip straight to the dashboard
  if (Store.isAuthed()) {
    window.location.replace("./admin.html");
    return;
  }

  const form = $("#loginForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = $("#loginUser").value.trim();
    const p = $("#loginPass").value;
    if (Store.login(u, p)) {
      toast("Signed in — loading dashboard…");
      // Brief delay so the toast is visible before redirect
      setTimeout(() => { window.location.href = "./admin.html"; }, 350);
    } else {
      toast("Invalid demo credentials.");
    }
  });

  /* ---------- trail scene readout (synced to the SVG timeline) ---------- */
  (function () {
    const svg = document.getElementById("loginScene");
    const elev = document.getElementById("lsElev");
    const dist = document.getElementById("lsDist");
    const state = document.getElementById("lsState");
    if (!svg || !elev) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (svg.pauseAnimations) svg.pauseAnimations();
      elev.textContent = "3,640"; dist.textContent = "4.2"; state.textContent = "Summit";
      return;
    }
    const DUR = 8, MAX_FT = 3640, MAX_MI = 4.2;
    const ease = (x) => x * x * (3 - 2 * x); // close to the SVG spline
    function tick() {
      const t = (svg.getCurrentTime ? svg.getCurrentTime() : performance.now() / 1000) % DUR;
      const f = t / DUR;
      const p = f < 0.75 ? ease(f / 0.75) : 1;
      elev.textContent = Math.round(p * MAX_FT).toLocaleString("en-US");
      dist.textContent = (p * MAX_MI).toFixed(1);
      state.textContent = f < 0.02 ? "Starting" : f < 0.75 ? "Climbing" : "Summit";
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();
})();
