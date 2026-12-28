// Diálogo compartilhado entre a página do projeto e o aplicativo offline.
export function openGuide(guide, folder, onClose, action) {
  const { name, title, slides, accent, bg, glow } = guide;
  const panel = document.createElement("dialog");
  panel.className = "dc-guide dc-pips";
  panel.setAttribute("aria-label", title + " · " + name);
  panel.style.setProperty("--g-accent", accent);
  panel.style.setProperty("--g-bg", bg);
  panel.style.setProperty("--g-glow", glow);
  panel.dataset.mode = bg.startsWith("#f") ? "light" : "dark";
  const icon = (path) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    path +
    '"/></svg>';
  const zoomIn = icon("M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5");
  const check = icon("m5 12 4 4L19 6");
  const left = icon("M20 12H4m7-7-7 7 7 7");
  const right = icon("M4 12h16m-7-7 7 7-7 7");
  panel.innerHTML = `<div class="dc-guide-body">
   <div class="dc-guide-head">
    <div class="dc-guide-mark">${icon("M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14")}</div>
    <div>
     <span class="dc-guide-name"></span><h2></h2>
     <a class="dc-guide-rights" href="/direitos.txt" target="_blank" rel="noopener noreferrer"
        aria-label="© 2026 Davi Cardoso. Abrir termos de uso e créditos em nova aba">© 2026 Davi Cardoso</a>
    </div>
    <button type="button" class="dc-guide-close" aria-label="Fechar guia">${icon("M6 6l12 12M6 18 18 6")}</button>
   </div>
   <div class="dc-guide-window"><div class="dc-guide-track"></div></div>
   <div class="dc-guide-bottom">
    <button type="button" class="dc-guide-prev" aria-label="Etapa anterior">${left}<span>Anterior</span></button>
    <div class="dc-guide-dots" role="group" aria-label="Escolher etapa"></div>
    <button type="button" class="dc-guide-next"><span>Próxima</span>${right}</button>
   </div>
   <div class="dc-guide-live" role="status" aria-live="polite" aria-atomic="true"></div>
  </div>
  <div class="dc-guide-full" hidden>
   <button type="button" aria-label="Voltar ao guia">${left}Voltar</button>
   <div class="dc-guide-scroll"><img alt=""></div>
  </div>`;
  const find = (s) => panel.querySelector(s);
  const track = find(".dc-guide-track"),
    dots = find(".dc-guide-dots"),
    close = find(".dc-guide-close"),
    prev = find(".dc-guide-prev"),
    next = find(".dc-guide-next"),
    full = find(".dc-guide-full"),
    body = find(".dc-guide-body"),
    screen = find(".dc-guide-window"),
    back = full.querySelector("button");
  find(".dc-guide-name").textContent = name;
  find("h2").textContent = title;
  let index = 0,
    finished = false;
  const count = slides.length;
  const stepTitle = (i) => "Etapa " + (i + 1) + " de " + count;
  const num = (n) => String(n).padStart(2, "0");
  function zoom(show) {
    body.hidden = show;
    full.hidden = !show;
    panel.classList.toggle("dc-zoomed", show);
    if (show) {
      const img = full.querySelector("img");
      img.src = folder + slides[index].image;
      img.alt = slides[index].alt;
      const scroller = find(".dc-guide-scroll");
      scroller.scrollTo(0, 0);
      back.focus({ preventScroll: true });
    } else
      track.children[index]
        .querySelector("button")
        .focus({ preventScroll: true });
  }
  slides.forEach((slide, i) => {
    const item = document.createElement("section");
    item.className = "dc-guide-slide";
    item.setAttribute("aria-label", stepTitle(i));
    item.innerHTML = `<button type="button" class="dc-guide-preview"><img decoding="async" draggable="false"><span>${zoomIn}</span></button>
      <div class="dc-guide-copy"><div class="dc-guide-count"></div><h3></h3><p></p>
      <div class="dc-guide-note">${icon("M9 17h6m-5 4h4m-5-7C3 9 6 3 12 3s9 6 3 11")}<span></span></div></div>`;
    const image = item.querySelector("img");
    image.alt = slide.alt;
    image.src = folder + slide.image;
    const preview = item.querySelector("button");
    preview.setAttribute("aria-label", "Ampliar imagem. " + slide.alt);
    preview.addEventListener("click", () => zoom(true));
    item.querySelector("h3").textContent = slide.heading;
    item.querySelector("p").textContent = slide.text;
    item.querySelector(".dc-guide-count").textContent =
      "ETAPA " + num(i + 1) + " / " + num(count);
    item.querySelector(".dc-guide-note span").textContent = slide.note;
    track.append(item);
    const dot = document.createElement("button");
    dot.type = "button";

    dot.title = slide.heading;
    dot.setAttribute("aria-label", stepTitle(i) + ". " + slide.heading);
    dot.addEventListener("click", () => go(i));
    dots.append(dot);
  });
  function go(i) {
    if (i < 0 || i >= count) return;
    index = i;
    panel.style.setProperty("--g-progress", String((i + 1) / count));
    const last = i === count - 1;
    track.style.transform = "translate3d(" + -100 * i + "%,0,0)";
    for (let k = 0; k < count; k++) {
      track.children[k].inert = k !== i;
      track.children[k].setAttribute("aria-hidden", String(k !== i));
      if (k === i) dots.children[k].setAttribute("aria-current", "step");
      else dots.children[k].removeAttribute("aria-current");
    }
    prev.disabled = i === 0;
    if (i === 0 && document.activeElement === prev)
      next.focus({ preventScroll: true });
    next.innerHTML = last
      ? "<span>Concluir</span>" + check
      : "<span>Próxima</span>" + right;
    next.setAttribute("aria-label", last ? "Concluir guia" : "Próxima etapa");
    next.title = last ? "Concluir guia" : "Próxima etapa";
    find(".dc-guide-live").textContent =
      stepTitle(i) +
      ". " +
      slides[i].heading +
      ". " +
      slides[i].text +
      " " +
      slides[i].note;
    screen.scrollTop = 0;
    screen.scrollLeft = 0;
  }
  function dispose() {
    if (finished) return;
    finished = true;
    panel.close();
    panel.remove();
  }
  function finish() {
    if (finished) return;
    dispose();
    onClose?.();
  }
  function dismiss() {
    if (!full.hidden) zoom(false);
    else finish();
  }
  back.onclick = () => zoom(false);
  close.onclick = finish;
  prev.onclick = () => go(index - 1);
  next.onclick = () => {
    if (index < count - 1) go(index + 1);
    else finish();
  };
  if (action) {
    const shortcut = document.createElement("button");
    shortcut.type = "button";
    shortcut.className = "dc-guide-shortcut";
    shortcut.textContent = action.label;
    shortcut.onclick = () => {
      finish();
      action.run();
    };
    track.lastElementChild.lastElementChild.append(shortcut);
  }
  panel.addEventListener("cancel", (e) => {
    e.preventDefault();
    dismiss();
  });
  panel.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (!full.hidden || e.altKey || e.metaKey || e.ctrlKey) return;
    const to = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: count - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (track.contains(document.activeElement))
      next.focus({ preventScroll: true });
    go(to);
  });
  panel.addEventListener("click", (event) => {
    if (event.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dismiss();
  });
  let touch;
  screen.addEventListener(
    "touchstart",
    (e) => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  screen.addEventListener("touchcancel", () => {
    touch = null;
  });
  screen.addEventListener(
    "touchend",
    (e) => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > 46 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        if (e.cancelable) e.preventDefault();
        go(index - Math.sign(dx));
      }
    },
    { passive: false },
  );
  go(0);
  document.body.append(panel);
  panel.showModal();
  return dispose;
}
