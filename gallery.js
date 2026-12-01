const portfolioGallery = (() => {
  const carousels = new WeakMap();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const activeImage = (button) => button.querySelector('img:not([aria-hidden="true"])');

  function bindSlideGestures(target, move) {
    let touch;
    let swiped = false;
    let lastWheel = -Infinity;
    target.addEventListener("pointerdown", (event) => {
      swiped = false;
      if (event.pointerType !== "touch" || !event.isPrimary || event.target.closest(".image-close")) return;
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    target.addEventListener("pointercancel", () => { touch = undefined; });
    target.addEventListener("pointerup", (event) => {
      if (touch?.id !== event.pointerId) return;
      const dx = event.clientX - touch.x;
      const dy = event.clientY - touch.y;
      touch = undefined;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.35) swiped = move(-Math.sign(dx));
    });
    target.addEventListener("click", (event) => {
      if (!swiped || event.detail === 0) return;
      swiped = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    target.addEventListener("wheel", (event) => {
      if (event.ctrlKey || event.metaKey) return;
      const direction = event.deltaX || (event.shiftKey ? event.deltaY : 0);
      if (!direction || !event.shiftKey && Math.abs(direction) <= Math.abs(event.deltaY)) return;
      const now = performance.now();
      if (now - lastWheel < 180) {
        event.preventDefault();
      } else if (move(Math.sign(direction))) {
        lastWheel = now;
        event.preventDefault();
      }
    }, { passive: false });
  }

  function mountCarousel(gallery) {
    const preview = gallery.querySelector(".image-preview");
    let image = activeImage(preview);
    const slider = gallery.querySelector(".effect-range input");
    const rail = slider.closest(".effect-range");
    const slides = [...gallery.querySelectorAll("[data-slide]")];
    const arrows = [...gallery.querySelectorAll("[data-gallery-step]")];
    const position = gallery.querySelector("[data-gallery-position]");
    const caption = gallery.querySelector("[data-current-slide]");
    let displayed = Math.max(0, slides.findIndex((slide) => slide.dataset.slide === image.dataset.image));
    let requested = displayed;
    let request = 0;
    const label = (index) => slides[index].textContent.trim();
    const stepIndex = (index, step) => (index + step + slides.length) % slides.length;

    function describe(index) {
      const name = label(index);
      return {
        file: slides[index].dataset.slide,
        background: slides[index].dataset.slideColor,
        alt: name,
        position: (index + 1) + " / " + slides.length,
      };
    }

    function updateText() {
      const current = describe(displayed);
      if (caption) caption.textContent = label(displayed);
      image.alt = current.alt;
      if (position) position.textContent = current.position;
      const value = position ? describe(requested).position : label(requested);
      slider.setAttribute("aria-valuetext", caption && position ? value + " · " + label(requested) : value);
    }

    function updateControls(index) {
      requested = index;
      slider.value = index;
      rail.style.setProperty("--effect-position", (index * 100 / (slides.length - 1)) + "%");
      for (const [order, slide] of slides.entries()) {
        if (slide.tagName === "BUTTON") slide.setAttribute("aria-pressed", String(order === index));
      }
      updateText();
    }

    function show(next, index, direction) {
      const previous = [...preview.querySelectorAll("img")];
      for (const old of previous) old.setAttribute("aria-hidden", "true");
      next.width = next.naturalWidth;
      next.height = next.naturalHeight;
      next.dataset.image = slides[index].dataset.slide;
      next.style.setProperty("--slide-background", slides[index].dataset.slideColor ?? "");
      image = next;
      displayed = index;
      preview.append(next);
      updateText();

      const removePrevious = () => previous.forEach((old) => old.remove());
      if (reducedMotion.matches || !next.animate) {
        removePrevious();
        return;
      }
      const fade = next.animate([
        { opacity: 0, transform: "translateX(" + direction * 1.25 + "%) scale(1.03)" },
        { opacity: 1, transform: "translateX(0) scale(1)" },
      ], { duration: 370, easing: "cubic-bezier(.22, .69, .25, 1)" });
      fade.finished.then(removePrevious, removePrevious);
    }

    async function select(index, direction = Math.sign(index - displayed)) {
      const version = ++request;
      updateControls(index);
      if (index === displayed) {
        preview.disabled = false;
        preview.removeAttribute("aria-busy");
        return image;
      }
      if (!arrows.length) preview.disabled = true;
      preview.setAttribute("aria-busy", "true");
      try {
        const next = await portfolioMedia.preview(slides[index].dataset.slide);
        if (version === request) {
          show(next, index, direction);
          return next;
        }
      } catch {
        if (version === request) updateControls(displayed);
      } finally {
        if (version === request) {
          preview.disabled = false;
          preview.removeAttribute("aria-busy");
        }
      }
    }

    function move(step) {
      void select(stepIndex(requested, step), step);
      return true;
    }

    slider.addEventListener("input", () => select(slider.valueAsNumber));
    slider.addEventListener("pointerdown", () => rail.classList.add("is-scrubbing"));
    for (const event of ["change", "pointerup", "pointercancel", "blur"]) {
      slider.addEventListener(event, () => rail.classList.remove("is-scrubbing"));
    }
    slides.forEach((slide, index) => {
      if (slide.tagName === "BUTTON") slide.addEventListener("click", () => select(index));
    });
    for (const arrow of arrows) {
      arrow.hidden = false;
      arrow.addEventListener("click", () => move(Number(arrow.dataset.galleryStep)));
    }
    if (arrows.length) {
      bindSlideGestures(preview, move);
      preview.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      });
    }
    preview.disabled = false;
    preview.removeAttribute("aria-busy");
    updateControls(displayed);
    carousels.set(preview, {
      describe, select, stepIndex, index: () => displayed,
      navigable: arrows.length > 0,
      hasCaption: Boolean(caption),
    });
    return updateText;
  }

  function mount(scope) {
    const translations = Array.from(scope.querySelectorAll("[data-gallery]"), mountCarousel);
    return () => translations.forEach((translate) => translate());
  }

  function mountImageViewer() {
    const dialog = document.querySelector(".image-dialog");
    if (!dialog.showModal) return;
    const view = dialog.querySelector(".image-view");
    const caption = view.querySelector("[data-current-slide]");
    const position = view.querySelector("[data-gallery-position]");
    const arrows = [...dialog.querySelectorAll(".image-arrow")];
    const image = new Image();
    image.decoding = "async";
    view.prepend(image);
    let source;
    let carousel;
    let selected;
    let displayed;
    let animation;
    let closing = false;
    let frame = 0;

    function describe(index) {
      const thumbnail = activeImage(source);
      return carousel ? carousel.describe(index) : { file: thumbnail.dataset.image, alt: thumbnail.alt };
    }

    function updateCaption() {
      if (!source || displayed === undefined) return;
      const shot = describe(displayed);
      image.alt = shot.alt;
      caption.hidden = carousel?.hasCaption === false;
      caption.textContent = caption.hidden ? "" : shot.alt;
      position.textContent = carousel?.navigable ? shot.position : "";
      caption.parentElement.hidden = caption.hidden && !carousel?.navigable;
    }

    function zoom() {
      const from = activeImage(source).getBoundingClientRect();
      const to = image.getBoundingClientRect();
      const scale = Math.min(from.width / to.width, from.height / to.height);
      if (reducedMotion.matches || !view.animate || !Number.isFinite(scale) || scale <= 0) {
        if (closing) dialog.close();
        return;
      }
      const dx = (from.left + from.right - to.left - to.right) / 2;
      const dy = (from.top + from.bottom - to.top - to.bottom) / 2;
      animation = view.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: .8 },
        { transform: "none", opacity: 1 },
      ], {
        duration: 400, direction: closing ? "reverse" : "normal",
        easing: "cubic-bezier(.25, .72, .25, 1)", fill: "both",
      });
      animation.onfinish = () => {
        animation.cancel();
        animation = undefined;
        if (closing) dialog.close();
      };
    }

    function showDialog() {
      const slideshow = Boolean(carousel?.navigable);
      dialog.classList.toggle("is-slideshow", slideshow);
      for (const arrow of arrows) arrow.hidden = !slideshow;
      position.hidden = !slideshow;
      document.documentElement.classList.add("image-view-open");
      dialog.showModal();
      zoom();
      requestAnimationFrame(() => {
        if (dialog.open && !closing) dialog.classList.add("is-shaded");
      });
    }

    async function show(index, thumbnail, initial = false) {
      const version = ++frame;
      const { file, background } = describe(index);
      const current = () => version === frame && !closing;
      const fetchOriginal = () => portfolioMedia.image(file, "full").then(({ element }) => element).catch(() => null);
      let original = initial ? fetchOriginal() : undefined;
      let next = await thumbnail;
      if (!current()) return;
      if (!next?.naturalWidth || next.dataset.image !== file) {
        next = await portfolioMedia.preview(file).catch(() => null);
      }
      if (!current()) return;
      if (!next) {
        original ??= fetchOriginal();
        next = await original;
        if (!current()) return;
        if (!next) {
          if (initial) source = undefined;
          else selected = displayed;
          return;
        }
      }
      image.width = next.naturalWidth;
      image.height = next.naturalHeight;
      image.style.setProperty("--slide-background", background ?? "");
      image.src = next.currentSrc || next.src;
      displayed = index;
      updateCaption();
      if (initial) {
        await image.decode().catch(() => {});
        if (!current()) return;
        showDialog();
      }
      const full = await (original ?? fetchOriginal());
      if (full && dialog.open && current()) image.src = full.currentSrc || full.src;
    }

    function open(preview) {
      if (source) return;
      source = preview;
      carousel = carousels.get(preview);
      selected = carousel?.index() ?? 0;
      displayed = undefined;
      closing = false;
      void show(selected, activeImage(preview), true);
    }

    function move(step) {
      if (!dialog.open || closing || !carousel?.navigable) return false;
      selected = carousel.stepIndex(selected, step);
      void show(selected, carousel.select(selected, step));
      return true;
    }

    function close() {
      if (!dialog.open || closing) return;
      closing = true;
      dialog.classList.remove("is-shaded");
      if (animation && !reducedMotion.matches) animation.reverse();
      else zoom();
    }

    document.addEventListener("click", (event) => {
      const preview = event.target.closest(".image-preview");
      if (preview && !preview.disabled && !preview.hasAttribute("aria-busy")) open(preview);
    });
    document.addEventListener("portfolio:language", updateCaption);
    for (const arrow of arrows) arrow.addEventListener("click", () => move(Number(arrow.dataset.galleryStep)));
    bindSlideGestures(view, move);
    dialog.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === "ArrowLeft" && move(-1) || event.key === "ArrowRight" && move(1)) event.preventDefault();
    });
    dialog.querySelector(".image-close").addEventListener("click", close);
    dialog.addEventListener("click", (event) => { if (event.target === dialog) close(); });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      close();
    });
    dialog.addEventListener("close", () => {
      ++frame;
      animation?.cancel();
      animation = undefined;
      dialog.classList.remove("is-shaded", "is-slideshow");
      document.documentElement.classList.remove("image-view-open");
      for (const arrow of arrows) arrow.hidden = true;
      source?.focus({ preventScroll: true });
      source = undefined;
      carousel = undefined;
    });
  }

  return { mount, mountImageViewer };
})();
