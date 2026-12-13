// Studio Giannetta, versione 3.
// motion (motion.dev): scroll, inView, animate  ·  anime.js: testo diviso, tracciato SVG, timeline
// Particelle sui pulsanti e linee di fondo: ispirate ai componenti Particle Button e Background Paths di KokonutUI.
import Lenis from "lenis";
import { animate, scroll, inView } from "motion";
import { createTimeline, splitText, svg, utils, stagger } from "animejs";

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SMALL = matchMedia("(max-width: 860px)");
const EASE = [0.22, 1, 0.36, 1];
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

/* ---------- scroll fluido ---------- */
const lenis = new Lenis({ lerp: 0.11, smoothWheel: !REDUCED });
(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { offset: id === "#inizio" ? 0 : -60, duration: 1.2 });
  });
});

/* ---------- testata e barra di avanzamento ---------- */
const top = document.getElementById("top");
let lastY = 0;
lenis.on("scroll", ({ scroll: y }) => {
  top.classList.toggle("is-solid", y > 40);
  top.classList.toggle("is-hidden", y > innerHeight * 0.8 && y > lastY + 2);
  if (y < lastY - 2) top.classList.remove("is-hidden");
  lastY = y;
});
scroll(animate(".progress", { scaleX: [0, 1] }, { ease: "linear" }));

if (REDUCED) document.querySelectorAll("[data-in]").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });

/* ---------- linee di fondo (stile Background Paths) ---------- */
(function paths() {
  const el = document.getElementById("paths");
  if (!el || REDUCED) return;
  const NS = "http://www.w3.org/2000/svg";
  const count = SMALL.matches ? 16 : 30;
  for (let i = 0; i < count; i++) {
    const p = document.createElementNS(NS, "path");
    const k = i * 5, j = i * 6;
    p.setAttribute("d", `M-${380 - k} -${189 + j}C-${380 - k} -${189 + j} -${312 - k} ${216 - j} ${152 - k} ${343 - j}C${616 - k} ${470 - j} ${684 - k} ${875 - j} ${684 - k} ${875 - j}`);
    p.setAttribute("pathLength", "1");
    p.style.strokeWidth = String(0.5 + i * 0.02);
    p.style.strokeOpacity = String(0.05 + i * 0.004);
    p.style.strokeDasharray = "0.3 1.7";
    el.appendChild(p);
    animate(p, { strokeDashoffset: [0, -2] }, { duration: 22 + (i % 7) * 4, ease: "linear", repeat: Infinity, delay: -(i * 1.7) });
  }
})();

/* ---------- hero: titolo parola per parola, pianta disegnata ---------- */
async function hero() {
  const h1 = document.getElementById("h1");
  const plan = document.getElementById("plan");
  const svgEl = plan.querySelector("svg");

  const words = REDUCED ? null : splitText(h1, { words: { wrap: "clip" } });
  const dims = svgEl.querySelectorAll(".dims path");
  const walls = svgEl.querySelectorAll(".w--outer path");
  const inner = svgEl.querySelectorAll(".w--inner path");
  const detail = svgEl.querySelectorAll(".w--detail path");
  const pts = svgEl.querySelectorAll(".pts path");
  const labels = svgEl.querySelectorAll(".labels text");
  if (REDUCED) return;

  utils.set(labels, { opacity: 0 });
  utils.set(".gaps", { opacity: 0 });
  utils.set(".hero__lead, .hero__actions, .kicker, .plan__cap, .facts", { opacity: 0 });

  const tl = createTimeline({ defaults: { ease: "outExpo" } });
  tl.add(".kicker", { opacity: [0, 1], translateY: [10, 0], duration: 700 }, 0)
    .add(words.words, { translateY: ["110%", "0%"], duration: 1100, delay: stagger(45) }, 80)
    .add(".hero__lead", { opacity: [0, 1], translateY: [16, 0], duration: 900 }, 700)
    .add(".hero__actions", { opacity: [0, 1], translateY: [16, 0], duration: 900 }, 820)
    .add(svg.createDrawable(walls), { draw: ["0 0", "0 1"], duration: 1800, ease: "inOutQuart" }, 300)
    .add(svg.createDrawable(inner), { draw: ["0 0", "0 1"], duration: 1300, delay: stagger(110), ease: "inOutQuart" }, 1000)
    .add(".gaps", { opacity: [0, 1], duration: 1 }, 1700)
    .add(svg.createDrawable(detail), { draw: ["0 0", "0 1"], duration: 900, delay: stagger(40) }, 1700)
    .add(svg.createDrawable(dims), { draw: ["0 0", "0 1"], duration: 1000, delay: stagger(80) }, 2200)
    .add(svg.createDrawable(pts), { draw: ["0 0", "0 1"], duration: 500, delay: stagger(80) }, 2500)
    .add(labels, { opacity: [0, 1], duration: 700, delay: stagger(70) }, 2700)
    .add(".plan__cap", { opacity: [0, 1], duration: 800 }, 2600)
    .add(".facts", { opacity: [0, 1], duration: 900 }, 1500);
}
document.fonts.ready.then(hero);

/* ---------- numeri che salgono ---------- */
inView("#facts", () => {
  document.querySelectorAll("[data-count]").forEach((el, i) => {
    const to = Number(el.dataset.count);
    if (REDUCED) return;
    animate(0, to, { duration: 1.6, delay: 0.2 + i * 0.08, ease: EASE, onUpdate: (v) => { el.textContent = Math.round(v); } });
  });
}, { amount: 0.6 });

/* ---------- titoli: parola per parola quando entrano ---------- */
document.querySelectorAll("[data-split]").forEach((h) => {
  if (REDUCED) return;
  const s = splitText(h, { words: { wrap: "clip" } });
  utils.set(s.words, { translateY: "110%" });
  inView(h, () => { animate(s.words, { translateY: ["110%", "0%"], duration: 900, delay: stagger(40), ease: "outExpo" }); }, { amount: 0.6 });
});

/* ---------- apparizioni dolci ---------- */
inView("[data-in]", (el) => {
  animate(el, { opacity: [0, 1], transform: ["translateY(18px)", "translateY(0px)"] }, { duration: 0.8, ease: EASE });
}, { amount: 0.2 });

document.querySelectorAll(".svc > li, .why li, .rev blockquote").forEach((el) => {
  if (REDUCED) return;
  el.style.opacity = 0;
  inView(el, () => { animate(el, { opacity: [0, 1], transform: ["translateY(20px)", "translateY(0px)"] }, { duration: 0.8, ease: EASE }); }, { amount: 0.25 });
});

/* ---------- attività: apertura e chiusura con altezza animata ---------- */
document.querySelectorAll(".svc details").forEach((d) => {
  d.removeAttribute("name");
  const body = d.querySelector(".svc__body");
  const paths = d.querySelectorAll("summary svg path, summary svg circle");
  let busy = false;
  d.querySelector("summary").addEventListener("click", (e) => {
    e.preventDefault();
    if (busy) return;
    if (!d.open) {
      document.querySelectorAll(".svc details[open]").forEach((o) => o !== d && o.querySelector("summary").click());
      d.open = true;
      if (REDUCED) return;
      busy = true;
      animate(body, { height: [0, body.scrollHeight + "px"], opacity: [0, 1] }, { duration: 0.55, ease: EASE }).then(() => { body.style.height = "auto"; busy = false; });
      if (paths.length) animate(svg.createDrawable(paths), { draw: ["0 0", "0 1"], duration: 900, delay: stagger(90), ease: "outQuart" });
    } else {
      if (REDUCED) { d.open = false; return; }
      busy = true;
      animate(body, { height: [body.offsetHeight + "px", 0], opacity: [1, 0] }, { duration: 0.4, ease: EASE }).then(() => { d.open = false; body.style.height = ""; body.style.opacity = ""; busy = false; });
    }
  });
});

/* ---------- cantieri: la pagina scorre, le foto vanno di lato ---------- */
(function gallery() {
  const sec = document.getElementById("cantieri");
  const track = document.getElementById("track");
  let stop = null;
  function setup() {
    stop?.(); stop = null;
    track.style.transform = "";
    sec.style.removeProperty("--cant-h");
    if (SMALL.matches || REDUCED) return;
    const dist = Math.max(0, track.scrollWidth - innerWidth);
    sec.style.setProperty("--cant-h", `${innerHeight + dist * 0.9}px`);
    stop = scroll(animate(track, { transform: ["translateX(0px)", `translateX(${-dist}px)`] }, { ease: "linear" }), { target: sec, offset: ["start start", "end end"] });
  }
  track.querySelectorAll("img").forEach((i) => i.addEventListener("load", setup, { once: true }));
  addEventListener("resize", setup);
  addEventListener("load", setup);
  setup();
})();

const lb = document.getElementById("lightbox"), lbImg = lb.querySelector("img");
document.querySelectorAll(".g").forEach((f) => f.addEventListener("click", () => {
  const img = f.querySelector("img");
  lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false; lenis.stop();
  if (!REDUCED) animate(lb, { opacity: [0, 1] }, { duration: 0.3 });
}));
const closeLb = () => { lb.hidden = true; lenis.start(); };
lb.addEventListener("click", closeLb);
addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeLb(); });

/* ---------- come lavoriamo: la linea si riempie con lo scroll ---------- */
(function steps() {
  const ol = document.getElementById("steps");
  const rail = document.createElement("i");
  rail.className = "rail";
  ol.prepend(rail);
  if (!REDUCED) scroll(animate(rail, { transform: ["scaleY(0)", "scaleY(1)"] }, { ease: "linear" }), { target: ol, offset: ["start 65%", "end 60%"] });
  ol.querySelectorAll("li").forEach((li) => {
    inView(li, () => { li.classList.add("is-on"); }, { margin: "0px 0px -45% 0px" });
    if (REDUCED) li.classList.add("is-on");
  });
})();

/* ---------- pulsanti con particelle (stile Particle Button) ---------- */
document.querySelectorAll(".btn--particles").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (REDUCED) return;
    const r = btn.getBoundingClientRect();
    const light = btn.classList.contains("btn--light");
    for (let i = 0; i < 18; i++) {
      const p = document.createElement("i");
      p.className = "particle" + (light ? " particle--light" : "");
      p.style.left = r.left + r.width / 2 + "px";
      p.style.top = r.top + r.height / 2 + "px";
      document.body.appendChild(p);
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 80;
      animate(p, { x: Math.cos(a) * d, y: Math.sin(a) * d - 20, opacity: [1, 0], scale: [1, 0.2], rotate: Math.random() * 180 }, { duration: 0.8 + Math.random() * 0.3, ease: "easeOut" }).then(() => p.remove());
    }
  });
});

/* ---------- modulo: apre la posta con il messaggio già scritto ---------- */
const form = document.getElementById("form"), note = document.getElementById("formNote");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  let ok = true;
  ["nome", "contatto"].forEach((n) => {
    const f = form.elements[n];
    const bad = !String(d.get(n) || "").trim();
    f.classList.toggle("is-bad", bad);
    if (bad) ok = false;
  });
  if (!ok) { note.textContent = "Inserisci il tuo nome e un recapito, così possiamo risponderti."; return; }
  const body = `Nome: ${d.get("nome")}\nRecapito: ${d.get("contatto")}\nRichiesta: ${d.get("tipo")}\n\n${d.get("msg") || ""}`;
  location.href = `mailto:info@studiogiannetta.com?subject=${encodeURIComponent("Richiesta dal sito: " + d.get("tipo"))}&body=${encodeURIComponent(body)}`;
  note.textContent = "Grazie. Si è aperto il tuo programma di posta: invia il messaggio e ti rispondiamo entro 24 ore.";
});

if (import.meta.env.DEV) window.__lenis = lenis;
