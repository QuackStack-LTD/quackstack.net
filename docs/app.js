(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = !root.classList.contains("js"), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, mix = (a, b, t) => a + (b - a) * t;

  // The pond is one drawing; scrolling moves a camera through it. x is counted from the duck, y from the water line.
  const dive = $(".dive"), stage = $(".stage"), scenes = $$(".scene"), cams = $$(".cam"), plates = $$(".plate"), arts = $$(".steps article"), h1 = $("h1"), l1 = $(".l1"), intro = $(".intro"), duckpos = $(".duckpos"), top = $(".top");
  const cable = ["cl", "cr", "cc"].map((id) => document.getElementById(id));
  const wires = $(".wires0");
  let w, h, u, view, phone, deep = 640;
  const cam = (z, sx, sy, y) => ({ z, x: (.5 - sx) * view / z, y: y + (.5 - sy) * 1000 / z });      // world point (0, y) lands at sx, sy of the screen
  let shots = [];
  const measure = () => {
    w = stage.clientWidth; h = stage.clientHeight; u = h / 1000; view = w / u; phone = w <= 1000 && h > w;
    scenes.forEach((s) => s.setAttribute("viewBox", `${-view / 2} -500 ${view} 1000`));
    const wl = parseFloat(getComputedStyle(root).getPropertyValue("--wl")) / 100, roof = phone ? l1.offsetTop + l1.offsetHeight + 6 : top.offsetHeight * .8;
    const z0 = Math.min((wl * h - roof) / (352 * u), (phone ? .86 : .47) * view / 570, 1.2);
    root.style.setProperty("--fd", `${Math.round(z0 * u * 190)}px`);
    deep = phone ? Math.round((1 - wl) * 1000 / z0 + 260) : 640;
    const zp = phone ? Math.min(.94 * view / 780, .8) : Math.min(1.12, .56 * view / 780), sx = phone ? .5 : .7, sy = phone ? .37 : .56;
    shots = [cam(z0, phone ? .52 : .735, wl, 0), ...[0, 1, 2, 3].map((i) => cam(zp, sx, sy, deep + i * 660)), phone ? cam(Math.min(.35, .86 * view / 780), .5, .245, 0) : h < 500 ? cam(.4, sx, .33, 0) : cam(.465, sx, .27, 0)];
  };
  const stops = [[.02, .13], [.23, .33], [.43, .53], [.63, .73], [.83, .95]];
  let shown = -2, wlNow = 0;
  const draw = () => {
    const y = scrollY; top.classList.toggle("dip", y > 40); top.classList.toggle("on", y > dive.offsetHeight - 90);
    const range = dive.offsetHeight - h, t = calm ? 0 : clamp(y / range);
    if (!calm && y > dive.offsetHeight) return;
    let c = shots[0], last = 0;
    stops.forEach(([a, b], i) => { const k = ease(clamp((t - a) / (b - a))); if (k > 0) { const p = shots[i], q = shots[i + 1], z = p.z * (q.z / p.z) ** k; c = { z, x: mix(p.x * p.z, q.x * q.z, k) / z, y: mix(p.y, q.y, k) }; last = i; } });
    const m = `scale(${c.z.toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`; cams.forEach((g) => g.setAttribute("transform", m));
    const k = ease(clamp((t - stops[4][0]) / (stops[4][1] - stops[4][0]))), py = plates.map((_, i) => mix(deep + i * 660, 300 + i * 300, k));
    if (draw.k !== k) { draw.k = k; plates.forEach((p, i) => p.setAttribute("transform", `translate(0 ${py[i].toFixed(1)})`)); cable[0].setAttribute("d", `M-352 ${py[0]}V${py[3]}`); cable[1].setAttribute("d", `M352 ${py[0]}V${py[3]}`); cable[2].setAttribute("d", `M0 ${py[3]}V${mix(phone ? deep - 380 : 300, 300, k).toFixed(0)}`); }
    const line = -c.y * c.z * u; if (!wlNow) wlNow = line; const dy = line - wlNow;                 // the words leave with the water line
    const gone = last > 0 || t > stops[0][1] ? 1 : clamp((t - .035) / .06); wires.style.opacity = phone ? gone : 1; for (const e of [h1, intro]) { e.style.transform = `translateY(${dy.toFixed(1)}px)`; e.style.opacity = 1 - gone; e.style.visibility = gone === 1 ? "hidden" : ""; }
    let s = -1; stops.forEach(([a, b], i) => { if (t > mix(a, b, i ? .5 : .6)) s = i; });      // the words change half way between two layers, so there is always something to read
    if (s !== shown) { shown = s; arts.forEach((a, i) => a.classList.toggle("on", i === s)); }
    plates.forEach((p, i) => p.classList.toggle("on", !calm && (Math.abs(i - last) < 2 || k > 0)));
  };
  let tick = false; const ask = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; draw(); }); } };
  const again = () => { const ow = w, oh = h; if (stage.clientWidth === ow && stage.clientHeight === oh) return; wlNow = 0; draw.k = -1; measure(); const c = shots[0]; wlNow = -c.y * c.z * u; draw(); };
  measure(); wlNow = -shots[0].y * shots[0].z * u; draw(); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", again); document.fonts?.ready.then(() => { w = 0; again(); });

  // quack
  const q = $(".quack"), say = () => { q.classList.remove("go"); void q.getBoundingClientRect(); q.classList.add("go"); };
  q.addEventListener("click", say); q.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); say(); } });

  // the menu closes when a place is chosen
  const menu = $("#menu"); menu.addEventListener("click", (e) => { if (e.target.closest("a")) menu.hidePopover?.(); });

  if (!calm) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -7% 0px" }); $$(".services li,.wall ul,.process li,.team li").forEach((e) => { e.classList.add("rise"); io.observe(e); }); }

  // the letter is written here and sent from the visitor's own mail app
  const form = $("form"), note = $(".note"), listen = $(".listen"), tilt = (d) => listen.style.setProperty("--tilt", d + "deg");
  const copy = async (text, b) => { const was = b.textContent; try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { b.textContent = "Press Ctrl+C"; } setTimeout(() => { b.textContent = was; }, 1800); };
  $(".copy").addEventListener("click", (e) => copy(e.target.dataset.copy, e.target));
  form.addEventListener("input", (e) => { if (e.target.value) tilt(-13 + (e.target.value.length % 9)); });
  form.addEventListener("submit", (e) => {
    e.preventDefault(); const f = new FormData(form), subject = `${f.get("kind")}: ${f.get("name")}`, body = `${f.get("message")}\n\n${f.get("name")}`;
    listen.classList.remove("talk"); void listen.getBoundingClientRect(); listen.classList.add("talk"); tilt(0);
    location.href = `mailto:contact@quackstack.net?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "No email app opened? "; const b = document.createElement("button"); b.type = "button"; b.className = "copy"; b.textContent = "Copy the text"; b.onclick = () => copy(`To: contact@quackstack.net\nSubject: ${subject}\n\n${body}`, b); note.append(b);
  });
})();
