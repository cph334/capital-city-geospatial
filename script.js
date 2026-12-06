(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var FALLBACK_EMAIL = "cph334@icloud.com";

  // Year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Header state
  var header = document.querySelector(".site-header");
  function onScroll() { header && header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      nav.classList.toggle("open", !open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { toggle.setAttribute("aria-expanded", "false"); nav.classList.remove("open"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { toggle.click(); toggle.focus(); }
    });
  }

  // Scroll reveal
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Comparison slider (range input handles keyboard, pointer and touch)
  var cmp = document.querySelector(".compare");
  var range = document.getElementById("compare-range");
  if (cmp && range) {
    var set = function (v) { cmp.style.setProperty("--pos", v + "%"); };
    range.addEventListener("input", function () { set(range.value); });
    set(range.value);
  }

  // Quote form: Netlify Forms on Netlify hosts, mailto elsewhere
  function formEndpoint() {
    var h = location.hostname;
    return /\.netlify\.(app|com)$/.test(h) ? "/" : null;
  }
  var form = document.getElementById("quote-form");
  var status = document.getElementById("form-status");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var invalid = null;
      form.querySelectorAll("[required]").forEach(function (f) {
        var bad = !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
        f.setAttribute("aria-invalid", bad ? "true" : "false");
        if (bad && !invalid) invalid = f;
      });
      if (invalid) {
        status.className = "form-status err";
        status.textContent = "Please complete the required fields.";
        invalid.focus();
        return;
      }
      var data = new FormData(form);
      var endpoint = formEndpoint();
      var btn = form.querySelector('button[type="submit"]');
      if (endpoint) {
        btn.disabled = true; status.className = "form-status"; status.textContent = "Sending…";
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(data).toString()
        }).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.reset();
          status.className = "form-status ok";
          status.textContent = "Thanks! Your request was received. We'll reply soon.";
        }).catch(function () {
          status.className = "form-status err";
          status.textContent = "Something went wrong. Please call (334) 223-3062 or email " + FALLBACK_EMAIL + ".";
        }).finally(function () { btn.disabled = false; });
      } else {
        var lines = [];
        ["name", "company", "email", "phone", "service", "location", "timeline", "details"].forEach(function (k) {
          var v = data.get(k); if (v) lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ": " + v);
        });
        var subject = "Quote request: " + (data.get("service") || "Drone services");
        location.href = "mailto:" + FALLBACK_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
        status.className = "form-status ok";
        status.textContent = "Opening your email app… If nothing happens, email " + FALLBACK_EMAIL + ".";
      }
    });
  }
})();
