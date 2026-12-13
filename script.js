/* ============================================================
   FORGE — site interactions
   Vanilla JS, no dependencies. Everything degrades gracefully.
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ----------------------------------------------------------
     1. Header: backdrop once the page scrolls
     ---------------------------------------------------------- */
  const header = $("#site-header");
  let lastStuck = null;

  function onScroll() {
    const stuck = window.scrollY > 8;
    if (stuck !== lastStuck) {
      header.classList.toggle("is-stuck", stuck);
      lastStuck = stuck;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------
     2. Mobile navigation
     ---------------------------------------------------------- */
  const nav = $("#site-nav");
  const navToggle = $("#nav-toggle");

  function closeNav() {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  navToggle.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") === "true";
    if (open) {
      closeNav();
    } else {
      nav.classList.add("is-open");
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "Close menu");
    }
  });

  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeNav();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeNav();
  });

  /* ----------------------------------------------------------
     3. Scroll reveal
     ---------------------------------------------------------- */
  const revealables = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealables.forEach((el) => revealObserver.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("is-in"));
  }

  /* ----------------------------------------------------------
     4. Active section in the nav
     ---------------------------------------------------------- */
  const navLinks = $$('.site-nav > a[href^="#"]');
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) =>
            link.classList.toggle(
              "is-current",
              link.getAttribute("href") === "#" + entry.target.id
            )
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ----------------------------------------------------------
     5. Count-up statistics
     ---------------------------------------------------------- */
  function animateCount(el) {
    const target = Number(el.dataset.count || 0);
    if (!target) return;
    const plus = el.querySelector(".plus");
    const duration = 1100;
    const start = performance.now();

    function frame(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(target * eased);
      el.textContent = String(value);
      if (plus) {
        const s = document.createElement("span");
        s.className = "plus";
        s.textContent = "+";
        el.appendChild(s);
      }
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const counts = $$("[data-count]");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counts.forEach((el) => countObserver.observe(el));
  }

  /* ----------------------------------------------------------
     6. Event filtering
     ---------------------------------------------------------- */
  const filterButtons = $$(".filter");
  const events = $$("#event-list .event");
  const emptyNote = $("#events-empty");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });

      let shown = 0;
      events.forEach((event) => {
        const match = filter === "all" || event.dataset.cat === filter;
        event.classList.toggle("is-hidden", !match);
        if (match) shown++;
      });

      if (emptyNote) emptyNote.hidden = shown !== 0;
    });
  });

  /* ----------------------------------------------------------
     7. Countdown to the next event
     ---------------------------------------------------------- */
  const NEXT_EVENT = {
    title: "Open Lab Night",
    meta: "Fri 6 Feb 2027 · 18:00 · Lab 3.14",
    date: new Date("2027-02-06T18:00:00")
  };

  const cd = {
    days: $("#cd-days"),
    hours: $("#cd-hours"),
    mins: $("#cd-mins"),
    secs: $("#cd-secs")
  };
  const nextTitle = $("#next-title");
  const nextMeta = $("#next-meta");

  if (cd.days && nextTitle && nextMeta) {
    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

    function tick() {
      const diff = NEXT_EVENT.date.getTime() - Date.now();

      if (diff <= 0) {
        cd.days.textContent = cd.hours.textContent = "00";
        cd.mins.textContent = cd.secs.textContent = "00";
        nextTitle.textContent = "Next season";
        nextMeta.textContent = "New dates announced in September";
        return;
      }

      const s = Math.floor(diff / 1000);
      cd.days.textContent = pad(Math.floor(s / 86400));
      cd.hours.textContent = pad(Math.floor((s % 86400) / 3600));
      cd.mins.textContent = pad(Math.floor((s % 3600) / 60));
      cd.secs.textContent = pad(s % 60);
    }

    nextTitle.textContent = NEXT_EVENT.title;
    nextMeta.textContent = NEXT_EVENT.meta;
    tick();
    setInterval(tick, 1000);
  }

  /* ----------------------------------------------------------
     8. Join form validation (client-side only)
     ---------------------------------------------------------- */
  const form = $("#join-form");
  const success = $("#form-success");
  const successText = $("#success-text");
  const successTitle = $("#success-title");
  const resetBtn = $("#form-reset");

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Please tell us your full name."),
    email: (v) => (EMAIL_RE.test(v.trim()) ? "" : "Enter a valid email address."),
    year: (v) => (v ? "" : "Pick your year of study."),
    track: (v) => (v ? "" : "Pick a track — “not sure yet” is a real answer."),
    agree: (_, el) => (el.checked ? "" : "Please accept the code of conduct.")
  };

  function showError(name, message) {
    const input = form.elements[name];
    const err = document.getElementById(name + "-err");
    if (err) err.textContent = message;
    if (input) {
      if (message) {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
      }
    }
  }

  function validateField(name) {
    const rule = rules[name];
    const input = form.elements[name];
    if (!rule || !input) return true;
    const message = rule(input.value, input);
    showError(name, message);
    return !message;
  }

  if (form) {
    // live-clean errors once the user fixes a field
    form.addEventListener("input", (e) => {
      const name = e.target.name;
      if (name && rules[name] && e.target.getAttribute("aria-invalid") === "true") {
        validateField(name);
      }
    });
    form.addEventListener("change", (e) => {
      const name = e.target.name;
      if (name && rules[name]) validateField(name);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      let firstBad = null;
      Object.keys(rules).forEach((name) => {
        if (!validateField(name) && !firstBad) firstBad = form.elements[name];
      });

      if (firstBad) {
        firstBad.focus({ preventScroll: false });
        return;
      }

      const name = form.elements.name.value.trim().split(/\s+/)[0];
      const track = form.elements.track.value;

      if (successTitle) successTitle.textContent = "Thanks, " + name + ".";
      if (successText) {
        successText.textContent =
          "You're pencilled in for the " + track.toLowerCase() +
          " track. Check your inbox for the lab safety briefing — see you on Friday.";
      }

      form.hidden = true;
      success.hidden = false;
      success.focus();
      success.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      Object.keys(rules).forEach((name) => showError(name, ""));
      success.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  /* ----------------------------------------------------------
     9. Footer year
     ---------------------------------------------------------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
