/* Infinite gallery: each photograph moves with its own card. */
(() => {
  'use strict';

  document.querySelectorAll('.gallery').forEach(gallery => {
    const photos = [...gallery.querySelectorAll('img')].map(image => ({
      src: image.getAttribute('src'),
      alt: image.alt
    }));
    if (photos.length < 2) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const modulo = (value, length) => ((value % length) + length) % length;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const slots = [];
    let position = 0;
    let target = 0;
    let velocity = 0;
    let frame = 0;
    let lastTime = 0;
    let timer = 0;
    let inView = false;
    let pointer = null;
    let stageWidth = 0;
    let smallWidth = 0;
    let largeWidth = 0;
    let gap = 0;

    gallery.classList.add('gallery-ready');
    gallery.tabIndex = 0;
    gallery.setAttribute('role', 'region');
    gallery.setAttribute('aria-roledescription', 'carrossel');
    gallery.setAttribute('aria-label', 'Galeria de design de interiores. Use as setas do teclado ou arraste para navegar.');
    gallery.replaceChildren();

    // Extra cards wrap only beyond the visible edges, keeping the loop seamless.
    for (let world = -4; world <= 4; world++) {
      const card = document.createElement('div');
      card.className = 'gallery-item';
      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', 'imagem');
      const surface = document.createElement('div');
      surface.className = 'gallery-card-surface';
      const image = document.createElement('img');
      image.draggable = false;
      image.decoding = 'async';
      surface.append(image);
      card.append(surface);
      gallery.append(card);
      slots.push({ card, surface, image, world, photo: -1 });
    }

    function render() {
      if (!stageWidth) return;
      slots.forEach(slot => {
        while (slot.world - position < -4.5) slot.world += slots.length;
        while (slot.world - position > 4.5) slot.world -= slots.length;
      });
      const ordered = [...slots].sort((a, b) => a.world - b.world);
      let cursor = 0;
      ordered.forEach(slot => {
        const distance = Math.abs(slot.world - position);
        const focus = clamp(1 - distance, 0, 1);
        const weight = focus * focus * (3 - 2 * focus);
        slot.width = smallWidth + (largeWidth - smallWidth) * weight;
        slot.height = smallWidth * 1.3833 + (largeWidth * .76 - smallWidth * 1.3833) * weight;
        slot.left = cursor;
        slot.center = cursor + slot.width / 2;
        cursor += slot.width + gap;
      });

      const lower = ordered.find(slot => slot.world === Math.floor(position));
      const upper = ordered.find(slot => slot.world === Math.ceil(position));
      const fraction = position - Math.floor(position);
      const anchor = lower.center + (upper.center - lower.center) * fraction;
      const tilt = preference.matches ? 0 : clamp(-velocity * .45, -3, 3);
      const visibleRadius = window.innerWidth < 768 ? 1.65 : 2.7;

      ordered.forEach(slot => {
        const photo = modulo(slot.world, photos.length);
        // A source changes only after its entire card wraps off screen.
        if (photo !== slot.photo) {
          slot.image.src = photos[photo].src;
          slot.image.alt = photos[photo].alt;
          slot.photo = photo;
        }
        const distance = Math.abs(slot.world - position);
        const opacity = clamp((visibleRadius + .45 - distance) / .45, 0, 1);
        const selected = slot.world === Math.round(position);
        const left = stageWidth / 2 + slot.left - anchor;
        slot.card.style.width = `${slot.width}px`;
        slot.card.style.height = `${slot.height}px`;
        slot.card.style.transform = `translate3d(${left}px, 0, 0)`;
        slot.card.style.opacity = String(opacity);
        slot.card.style.zIndex = String(100 - Math.round(distance * 10));
        slot.card.style.pointerEvents = opacity > .2 ? 'auto' : 'none';
        slot.card.dataset.world = String(slot.world);
        slot.card.classList.toggle('featured', selected);
        slot.card.setAttribute('aria-label', `${photo + 1} de ${photos.length}`);
        slot.card.setAttribute('aria-hidden', String(opacity < .05));
        slot.card.setAttribute('aria-current', String(selected));
        slot.surface.style.transform = `perspective(1000px) rotateY(${tilt * .35}deg) rotateZ(${tilt}deg)`;
        slot.image.style.transform = `translate3d(${tilt * -.7}px, 0, 0)`;
      });
      gallery.dataset.activeIndex = String(modulo(Math.round(position), photos.length));
      gallery.dataset.moving = String(Math.abs(target - position) > .0005 || Math.abs(velocity) > .005);
    }

    function measure() {
      const width = gallery.clientWidth;
      if (Math.abs(width - stageWidth) < .5) return;
      stageWidth = width;
      gap = parseFloat(getComputedStyle(gallery).columnGap) || 16;
      const sideCount = window.innerWidth < 768 ? 2 : 4;
      smallWidth = (stageWidth - sideCount * gap) / (sideCount + 2.52);
      largeWidth = smallWidth * 2.52;
      gallery.style.setProperty('--gallery-height', `${largeWidth * .76}px`);
      render();
    }

    function stopTimer() {
      clearTimeout(timer);
      timer = 0;
    }

    function schedule() {
      stopTimer();
      if (!inView || document.hidden || pointer) return;
      timer = setTimeout(() => goTo(target + 1), 3200);
    }

    function animate(now) {
      frame = 0;
      const dt = Math.min((now - lastTime) / 1000 || 1 / 60, .032);
      lastTime = now;
      if (!pointer?.dragging) {
        const acceleration = (target - position) * 180 - velocity * 24;
        velocity += acceleration * dt;
        position += velocity * dt;
      }
      const settled = !pointer?.dragging && Math.abs(target - position) < .0005 && Math.abs(velocity) < .005;
      if (settled) {
        position = target;
        velocity = 0;
      }
      render();
      if (!settled || pointer?.dragging) frame = requestAnimationFrame(animate);
    }

    function wake() {
      if (frame) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }

    function goTo(next) {
      target = Math.round(next);
      if (preference.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        position = target;
        velocity = 0;
        render();
      } else {
        render();
        wake();
      }
      schedule();
    }

    gallery.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      goTo(target + (event.key === 'ArrowRight' ? 1 : -1));
    });

    gallery.addEventListener('pointerdown', event => {
      if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
      stopTimer();
      pointer = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        start: position,
        previous: position,
        time: performance.now(),
        dragging: false,
        card: event.target.closest('.gallery-item')
      };
      // Keep the release event even when the pointer leaves the gallery.
      gallery.setPointerCapture(event.pointerId);
    });

    gallery.addEventListener('pointermove', event => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      if (!pointer.dragging) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
        pointer.dragging = true;
        gallery.classList.add('is-dragging');
        gallery.setPointerCapture(event.pointerId);
      }
      const now = performance.now();
      const stride = (smallWidth + largeWidth) / 2 + gap;
      position = pointer.start - dx / stride;
      const dt = Math.max((now - pointer.time) / 1000, .008);
      velocity = clamp((position - pointer.previous) / dt, -7, 7);
      target = Math.round(position);
      pointer.previous = position;
      pointer.time = now;
      render();
      wake();
    });

    function release(event, cancelled = false) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const gesture = pointer;
      pointer = null;
      gallery.classList.remove('is-dragging');
      if (gallery.hasPointerCapture(event.pointerId)) gallery.releasePointerCapture(event.pointerId);
      if (gesture.dragging) {
        const recent = performance.now() - gesture.time < 120;
        goTo(position + (recent && !cancelled ? clamp(velocity * .12, -.7, .7) : 0));
      } else if (!cancelled && gesture.card &&
                 document.elementFromPoint(event.clientX, event.clientY)?.closest('.gallery') === gallery) {
        goTo(Number(gesture.card.dataset.world));
      } else {
        goTo(position);
      }
    }

    gallery.addEventListener('pointerup', event => release(event));
    gallery.addEventListener('pointercancel', event => release(event, true));
    gallery.addEventListener('lostpointercapture', event => release(event, true));
    gallery.addEventListener('dragstart', event => event.preventDefault());
    function cancelInteraction() {
      if (!pointer) return;
      const id = pointer.id;
      pointer = null;
      gallery.classList.remove('is-dragging');
      if (gallery.hasPointerCapture(id)) gallery.releasePointerCapture(id);
      goTo(position);
    }

    window.addEventListener('blur', cancelInteraction);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelInteraction();
      schedule();
    });
    preference.addEventListener('change', () => {
      if (preference.matches) goTo(target);
      schedule();
    });
    new ResizeObserver(measure).observe(gallery);
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      schedule();
    }, { threshold: .1 }).observe(gallery);
    measure();
  });
})();
