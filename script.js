/* ============ HELPERS ============ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ============ FOOTER YEAR ============ */
$("#year").textContent = new Date().getFullYear();

/* ============ MOBILE MENU ============ */
const navLinks = $("#nav-links");
$("#menu-toggle").addEventListener("click", () => navLinks.classList.toggle("open"));
$$("#nav-links a").forEach(link =>
  link.addEventListener("click", () => navLinks.classList.remove("open"))
);

/* ============ NAVBAR SHADOW + ACTIVE LINK ============ */
const navbar = $("#navbar");
const sections = $$("main section[id]");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 20);

  let current = "home";
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  $$("#nav-links a").forEach(a =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + current)
  );
});

/* ============ DARK MODE (remembers choice) ============ */
const themeBtn = $("#theme-toggle");
const root = document.documentElement;

function setTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  try { localStorage.setItem("theme", theme); } catch (e) {}
}

let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
setTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

themeBtn.addEventListener("click", () =>
  setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark")
);

/* ============ TYPING EFFECT ============ */
const roles = ["an Explorer", "an MUN Delegate", "a Debater", "a Lifelong Learner"];
const typedEl = $("#typed");
let roleIndex = 0, charIndex = 0, deleting = false;

function type() {
  const word = roles[roleIndex];
  typedEl.textContent = word.slice(0, charIndex);

  if (!deleting && charIndex < word.length) {
    charIndex++;
    setTimeout(type, 100);
  } else if (!deleting) {
    deleting = true;
    setTimeout(type, 1400);
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(type, 50);
  } else {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    setTimeout(type, 300);
  }
}
type();

/* ============ SCROLL REVEAL + SKILL BARS + COUNTERS ============ */
function animateCount(el) {
  const target = +el.dataset.target;
  let n = 0;
  const step = Math.max(1, Math.ceil(target / 40));
  const timer = setInterval(() => {
    n = Math.min(n + step, target);
    el.textContent = n;
    if (n >= target) clearInterval(timer);
  }, 40);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    el.classList.add("visible");

    $$(".fill", el).forEach(bar => (bar.style.width = bar.dataset.level + "%"));
    $$(".count", el).forEach(animateCount);

    observer.unobserve(el);
  });
}, { threshold: 0.15 });

$$(".reveal").forEach(el => observer.observe(el));

/* ============ MISSING-IMAGE FALLBACK ============ */
$$(".card img").forEach(img => {
  img.addEventListener("error", () => img.closest(".card").classList.add("no-img"));
});

/* ============ LIGHTBOX FOR ACHIEVEMENT PHOTOS ============ */
const lightbox = $("#lightbox");
const lightboxImg = $("#lightbox-img");
const lightboxCaption = $("#lightbox-caption");

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}

$$(".card img").forEach(img => {
  img.addEventListener("click", () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = img.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });
});

$("#lightbox-close").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLightbox(); });

/* ============ CONTACT FORM (front-end validation only) ============ */
const form = $("#contact-form");
const status = $("#form-status");

form.addEventListener("submit", e => {
  e.preventDefault();
  let valid = true;

  $$(".field", form).forEach(field => {
    const input = $("input, textarea", field);
    const emailOk = input.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
    const ok = input.value.trim() !== "" && emailOk;
    field.classList.toggle("error", !ok);
    if (!ok) valid = false;
  });

  status.className = "form-status " + (valid ? "ok" : "bad");
  status.textContent = valid
    ? "Thank you! Your message is ready to send."
    : "Please fill in all fields correctly.";

  if (valid) form.reset();
  // To really receive messages, connect this form to a service
  // such as Formspree or EmailJS.
});
