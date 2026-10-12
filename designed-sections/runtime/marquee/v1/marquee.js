/* marquee@1: autoplaying decorative tracks.
 * Moved whole from the runtime's view.js, unedited.
 * create() defines functions and nothing else: no listener, no DOM, no
 * registration. A behaviour change is marquee@2, pinned by the kinds that want it. */
import motionControlV1 from '@patternpaste/designed-motion-control-v1';
export default {
  name: 'marquee', version: 1, provides: ['marquee'], requires: [motionControlV1],
  create({ root, engine, context, reduced, ctx }) {
    const { on, onDestroy, onSettle, canAnimate, set, motionControl } = ctx;

    /* Autoplaying decorative tracks with an explicit pause control. Originals remain
     * accessible; clones fill the seam. Motion off restores normal document flow. */
    function marquee(options = {}) {
      const savedSpeed = Number(root.dataset.marqueeSpeed ?? 1);
      const speedMultiplier = Number.isFinite(savedSpeed) ? Math.min(2, Math.max(0.25, savedSpeed)) : 1;
      const tracks = (options.tracks || []).filter(track => track?.children.length);
      if (!tracks.length) return null;
      const { button: control, update: controlState } = motionControl('patternpaste-marquee-control');
      tracks[0].before(control);
      const cursor = document.createElement('span');
      cursor.className = 'patternpaste-marquee-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      cursor.hidden = true;
      const arrow = direction => {
        const node = document.createElement('span');
        node.className = 'patternpaste-marquee-cursor-' + direction;
        node.textContent = direction === 'left' ? '«' : '»';
        return node;
      };
      const cursorAction = document.createElement('span');
      cursorAction.className = 'patternpaste-marquee-cursor-action';
      cursor.append(arrow('left'), cursorAction, arrow('right'));
      let hoveredRow = null;
      let interaction = root.dataset.marqueeInteraction === 'drag' ? 'drag' : 'hover';
      let drag = null;
      let suppressedClick = null;
      function hideCursor() { cursor.hidden = true; hoveredRow = null; }
      function cursorState() {
        cursorAction.textContent = interaction === 'drag' ? 'Drag' : hoveredRow?.held ? 'Resume' : 'Pause';
        cursor.classList.toggle('is-drag', interaction === 'drag');
        cursor.classList.toggle('is-paused', interaction !== 'drag' && !!hoveredRow?.held);
      }
      let running = false;
      const drive = { rate: 1 };
      let rebuilding = false;
      const rows = tracks.map(track => ({ track, originals: [...track.children], clones: [], animation: null, viewport: null, held: false, phase: 0 }));
      const originalTabs = new Map();
      function finishDrag() {
        if (!drag) return;
        const ended = drag;
        drag = null;
        if (ended.moved) suppressedClick = { row: ended.row, until: performance.now() + 500 };
        ended.viewport.classList.remove('is-dragging');
        if (ended.viewport.hasPointerCapture(ended.pointerId)) ended.viewport.releasePointerCapture(ended.pointerId);
        playState();
      }
      function clear() {
        finishDrag();
        hideCursor();
        rows.forEach(row => {
          if (row.animation) row.phase = row.animation.phase;
          row.animation?.kill(); row.animation = null;
          row.clones.forEach(clone => clone.remove()); row.clones = [];
          set(row.track, { clearProps: 'transform' });
          row.track.classList.remove('patternpaste-marquee-active');
          if (row.viewport) {
            if (row.viewport.contains(control)) row.viewport.before(control);
            row.viewport.replaceWith(row.track); row.viewport = null;
          }
        });
        originalTabs.forEach((value, node) => { if (value === null) node.removeAttribute('tabindex'); else node.setAttribute('tabindex', value); });
        originalTabs.clear();
      }
      function stop() {
        running = false;
        clear();
        rows.forEach(row => { row.held = false; });
        rateTo?.stop(); drive.rate = 1;
        controlState(false);
      }
      function playState() {
        rows.forEach(row => {
          if (!row.animation) return;
          if (!running || drag?.row === row || row.held || !drive.rate || document.hidden || root.contains(document.activeElement) && document.activeElement !== control) row.animation.pause();
          else { row.animation.rate(drive.rate); row.animation.play(); }
          row.viewport?.classList.toggle('is-paused', row.held);
        });
      }
      function build() {
        if (rebuilding || !running || !canAnimate()) return;
        rebuilding = true;
        clear();
        rows.forEach((row, index) => {
          const { track, originals } = row;
          const viewport = document.createElement('div');
          viewport.className = 'patternpaste-marquee-viewport';
          viewport.classList.toggle('is-draggable', interaction === 'drag');
          track.before(viewport); viewport.append(track); row.viewport = viewport;
          if (index === 0) viewport.append(control);
          // Collapse the static cards before measuring: removing their scrollbar
          // can widen the section, especially in a mobile preview iframe.
          track.classList.add('patternpaste-marquee-active');
          // Bleed only to this section's edges, including inside a nested layout.
          // Measuring the actual inset honours asymmetric native owner padding.
          // The width is the column plus the two insets, never a pixel width of
          // the section: a build removes the running rows, a scrollbar can
          // come or go while it measures, and a fixed width taken then kept
          // crosscurrent's first row 15px too wide (2026-09-23). Insets are
          // padding and do not move with a scrollbar; the percentage does.
          const sectionBounds = root.getBoundingClientRect();
          const viewportBounds = viewport.getBoundingClientRect();
          const insetLeft = viewportBounds.left - (sectionBounds.left + root.clientLeft);
          const insetRight = (sectionBounds.left + root.clientLeft + root.clientWidth) - viewportBounds.right;
          viewport.style.width = `calc(100% + ${insetLeft + insetRight}px)`;
          viewport.style.marginLeft = -insetLeft + 'px';
          const clone = item => {
            const copy = item.cloneNode(true);
            copy.setAttribute('aria-hidden', 'true'); copy.inert = true;
            [copy, ...copy.querySelectorAll('[id]')].forEach(node => node.removeAttribute('id'));
            copy.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(node => node.setAttribute('tabindex', '-1'));
            track.append(copy); row.clones.push(copy); return copy;
          };
          const first = clone(originals[0]);
          const distance = first.getBoundingClientRect().left - originals[0].getBoundingClientRect().left;
          if (!(distance > 0)) {
            first.remove(); row.clones = [];
            track.classList.remove('patternpaste-marquee-active');
            if (viewport.contains(control)) viewport.before(control);
            viewport.replaceWith(track); row.viewport = null;
            return;
          }
          originals.slice(1).forEach(clone);
          const copies = Math.ceil(viewport.clientWidth / distance) + 1;
          for (let count = 1; count < copies; count++) originals.forEach(clone);
          originals.forEach(item => item.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(node => {
            originalTabs.set(node, node.getAttribute('tabindex')); node.setAttribute('tabindex', '-1');
          }));
          const reverse = options.alternate && index % 2 === 1;
          row.distance = distance;
          row.reverse = reverse;
          // Native track padding belongs to the static layout. Align the first
          // repeating item with the viewport so wrapping cannot reveal that inset.
          const inset = originals[0].getBoundingClientRect().left - viewport.getBoundingClientRect().left;
          row.duration = distance / (Math.max(8, options.speed || 28) * speedMultiplier);
          context.add(() => { row.animation = engine.loop(track, { from: { x: (reverse ? -distance : 0) - inset }, to: { x: (reverse ? 0 : -distance) - inset }, duration: row.duration }); });
          row.animation.phase = row.phase;
        });
        rebuilding = false;
        playState();
      }
      function start() {
        if (running || !canAnimate()) return;
        running = true;
        controlState(false);
        build();
      }
      // Hover steering eases the shared rate; each row follows it in playState().
      let rateTo = null;
      if (context) context.add(() => { rateTo = engine.quickTo(drive, 'rate', { duration: .42, ease: 'power2.out', onUpdate: playState }); });
      function hold(row, held) {
        row.held = held;
        cursorState();
        const allHeld = rows.every(item => item.held);
        controlState(allHeld);
        playState();
      }
      on(control, 'click', () => {
        const held = !rows.every(row => row.held);
        rows.forEach(row => hold(row, held));
      });
      // Previously saved sections keep hover steering. Drag changes the existing
      // loop phase directly, so either direction can cross any number of seams.
      on(root, 'pointermove', event => {
        if (event.pointerType === 'touch' || !running) { hideCursor(); return; }
        const viewport = drag?.viewport || event.target.closest('.patternpaste-marquee-viewport');
        if (!viewport) { hideCursor(); if (interaction === 'hover') rateTo?.to(1); return; }
        const bounds = viewport.getBoundingClientRect();
        const position = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
        if (interaction === 'hover') rateTo?.to(Math.abs(position) <= .2 ? 0 : Math.sign(position) * (Math.abs(position) - .2) / .8 * 2.5);
        if (root.dataset.marqueeCursor === 'false' || event.target.closest('button,input,select,textarea') || interaction === 'hover' && event.target.closest('a')) { hideCursor(); return; }
        hoveredRow = rows.find(row => row.viewport === viewport);
        if (!hoveredRow) { hideCursor(); return; }
        if (cursor.parentNode !== viewport) viewport.append(cursor);
        cursor.hidden = false;
        cursor.dataset.direction = interaction === 'drag' ? 'drag' : Math.abs(position) <= .2 ? 'hold' : position < 0 ? 'left' : 'right';
        cursorState();
        cursor.style.left = Math.max(4, Math.min(bounds.width - cursor.offsetWidth - 4, event.clientX - bounds.left + 18)) + 'px';
        cursor.style.top = Math.max(4, Math.min(bounds.height - cursor.offsetHeight - 4, event.clientY - bounds.top + 18)) + 'px';
      });
      on(root, 'pointerleave', () => { if (!drag) hideCursor(); if (interaction === 'hover') rateTo?.to(1); });
      on(root, 'pointerdown', event => {
        if (event.pointerType === 'touch') hideCursor();
        if (!drag && event.isPrimary !== false) suppressedClick = null;
        if (!running || interaction !== 'drag' || drag || event.button !== 0 || event.isPrimary === false || event.target.closest('button,input,select,textarea,[contenteditable="true"]')) return;
        const row = rows.find(item => item.viewport?.contains(event.target));
        if (!row?.animation) return;
        drag = { row, viewport: row.viewport, pointerId: event.pointerId, x: event.clientX, y: event.clientY, phase: row.animation.phase, focused: document.activeElement, moved: false };
        playState();
      });
      on(window, 'pointermove', event => {
        if (!drag || drag.pointerId !== event.pointerId) return;
        const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        if (!drag.moved) {
          if (event.pointerType === 'touch' && Math.abs(dy) > 4 && Math.abs(dy) >= Math.abs(dx)) { finishDrag(); hideCursor(); return; }
          if (Math.abs(dx) < 4) return;
          drag.moved = true;
          drag.viewport.classList.add('is-dragging');
          drag.viewport.setPointerCapture(event.pointerId);
          // A dragged link may have received focus from pointerdown. Do not let
          // that incidental focus keep every row paused after the gesture ends.
          if (document.activeElement !== drag.focused && drag.viewport.contains(document.activeElement)) document.activeElement.blur();
        }
        if (event.cancelable) event.preventDefault();
        const { row, phase } = drag;
        const next = phase + dx / row.distance * (row.reverse ? 1 : -1);
        row.animation.phase = next;
      }, { passive: false });
      on(window, 'pointerup', event => { if (drag?.pointerId === event.pointerId) finishDrag(); });
      on(window, 'pointercancel', event => { if (drag?.pointerId === event.pointerId) { finishDrag(); hideCursor(); } });
      on(root, 'lostpointercapture', event => { if (drag?.pointerId === event.pointerId) { finishDrag(); hideCursor(); } });
      on(window, 'blur', () => { finishDrag(); hideCursor(); });
      on(root, 'dragstart', event => { if (interaction === 'drag' && rows.some(row => row.viewport?.contains(event.target))) event.preventDefault(); });
      on(window, 'scroll', hideCursor, true);
      on(root, 'click', event => {
        if (event.detail !== 0 && suppressedClick && performance.now() < suppressedClick.until && suppressedClick.row.viewport?.contains(event.target)) {
          suppressedClick = null; event.preventDefault(); event.stopImmediatePropagation(); return;
        }
        if (!running || event.target.closest('a,button,input,select,textarea') || window.getSelection()?.toString()) return;
        const row = rows.find(row => row.viewport?.contains(event.target));
        if (row) hold(row, !row.held);
      }, true);
      on(root, 'focusin', playState);
      on(root, 'focusout', event => {
        if (!root.contains(event.relatedTarget)) rows.forEach(row => { if (running && drag?.row !== row && !row.held && drive.rate && !document.hidden) { row.animation?.rate(drive.rate); row.animation?.play(); } });
      });
      on(document, 'visibilitychange', () => { if (document.hidden) { finishDrag(); hideCursor(); } playState(); });
      on(window, 'resize', build);
      /* A scrollbar that appears after the first build narrows the section
       * with no window resize, and the first row kept the wider bleed: a
       * sideways scroll in crosscurrent's preview iframe (2026-09-23). So the
       * section's own width rebuilds too. */
      let builtWidth = root.clientWidth;
      const widthWatch = 'ResizeObserver' in window ? new ResizeObserver(() => {
        if (Math.abs(root.clientWidth - builtWidth) > 1) { builtWidth = root.clientWidth; build(); }
      }) : null;
      widthWatch?.observe(root);
      onDestroy(() => widthWatch?.disconnect());
      tracks.forEach(track => track.querySelectorAll('img').forEach(img => on(img, 'load', build)));
      if (document.fonts) on(document.fonts, 'loadingdone', build);
      let available = false;
      const availability = () => {
        const next = canAnimate();
        if (!next) stop();
        else if (!available) start();
        available = next;
        control.hidden = !next;
      };
      on(reduced, 'change', availability);
      const observer = new MutationObserver(() => {
        const next = root.dataset.marqueeInteraction === 'drag' ? 'drag' : 'hover';
        if (next !== interaction) {
          finishDrag(); hideCursor(); interaction = next;
          rateTo?.stop(); drive.rate = 1;
          rows.forEach(row => row.viewport?.classList.toggle('is-draggable', interaction === 'drag'));
          cursorState(); playState();
        }
        if (root.dataset.marqueeCursor === 'false') hideCursor();
        availability();
      });
      observer.observe(root, { attributes: true, attributeFilter: ['data-motion', 'data-marquee-cursor', 'data-marquee-interaction'] });
      onSettle(stop);
      onDestroy(() => { stop(); rateTo?.kill(); observer.disconnect(); control.remove(); cursor.remove(); });
      availability();
      // loops(): each running row's track, seconds per cycle and phase (0 to 1, settable),
      // so a check can read or place a loop without knowing the engine.
      const loops = () => rows.filter(row => row.animation).map(row => ({ track: row.track, duration: row.duration, get phase() { return row.animation.phase; }, set phase(value) { row.animation.phase = value; } }));
      return { stop, loops, get running() { return running; } };
    }

    return { marquee };
  },
};
