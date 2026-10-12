/* core@1, module @patternpaste/designed-core-v1: the one runtime every kind view
 * registers with. It owns mounting and the double-mount guard, the motion decision,
 * listener tracking and teardown, the Anime.js adapter, and ctx.extend(), which gives
 * a mount the feature modules its kind pins (runtime/<feature>/v<N>/). Choreography
 * stays in each kinds/<kind>/view.js.
 *
 * FROZEN. scripts/__tests__/runtime-modules.test.js pins this file's fingerprint;
 * changing it is a rule change at Jake's call. New core behaviour is core@2.
 * Core imports nothing. */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const initializers = new Map();
let nextId = 0;

function wrapIndex(value, length, fallback) {
  const numeric = Number(value);
  const requested = Number.isFinite(numeric) ? Math.trunc(numeric) : fallback;
  return ((requested % length) + length) % length;
}

/* The animation engine every mounted section drives: Anime.js 4.5.0 (MIT), vendored
 * as window.patternpasteAnime. It animates and writes the styles itself; this adapter
 * gives kinds one small vocabulary (seconds, x/y/rotation/xPercent, power1 to power4,
 * sine, expo, circ, back, elastic and bounce eases, stagger, clearProps, timeline
 * positions) and translates it: milliseconds, Anime's ease and transform names. */
const animeEngine = (() => {
  const A = () => window.patternpasteAnime;
  const RESERVED = new Set(['duration', 'delay', 'ease', 'stagger', 'onComplete', 'onUpdate', 'onStart', 'overwrite', 'clearProps', 'immediateRender', 'defaults']);
  const NAMES = { x: 'translateX', y: 'translateY', xPercent: 'translateX', yPercent: 'translateY', rotation: 'rotate' };
  const TRANSFORM = new Set(['x', 'y', 'xPercent', 'yPercent', 'rotation', 'rotate', 'scale', 'scaleX', 'scaleY', 'transform']);
  const RECORD = /^(?:translate[XYZ]?|rotate[XYZ]?|scale[XYZ]?|skew[XY]?|perspective|matrix(?:3d)?)$/;
  const CURVES = { power1: 'Quad', quad: 'Quad', power2: 'Cubic', cubic: 'Cubic', power3: 'Quart', quart: 'Quart', power4: 'Quint', quint: 'Quint', strong: 'Quint', sine: 'Sine', expo: 'Expo', circ: 'Circ', back: 'Back', elastic: 'Elastic', bounce: 'Bounce' };
  const ease = (name = 'power1.out') => {
    if (typeof name === 'function') return name;
    const match = /^([a-z]+\d?)(?:\.(in|out|inOut))?(\(.*\))?$/i.exec(name) || [];
    return CURVES[match[1]] ? (match[2] || 'out') + CURVES[match[1]] + (match[3] || '') : 'linear';
  };
  const list = (targets) => (targets == null ? [] : typeof targets === 'string' || isNaN(targets.length) || targets instanceof Element ? A().utils.$(targets) : [...targets].filter(Boolean));
  // The transform shorthands mean transforms only on an element; a plain object
  // (a kind's own state, the marquee's drive) keeps its own keys and plain numbers.
  const isElement = (nodes) => nodes[0] instanceof Element;
  const nameOf = (key, nodes) => (isElement(nodes) && NAMES[key]) || key;
  const value = (key, v, nodes) => {
    const unit = isElement(nodes) && key.endsWith('Percent') ? '%' : '';
    return typeof v === 'function' ? (node, index) => value(key, v(index, node, nodes), nodes) : unit ? parseFloat(v) + unit : v;
  };
  /* The runtime's vars (and a fromTo's from) as Anime.js parameters. */
  function params(vars, nodes, from = {}) {
    const out = { duration: (vars.duration ?? .5) * 1000, ease: ease(vars.ease), composition: 'replace' };
    Object.keys({ ...from, ...vars }).filter((key) => !RESERVED.has(key)).forEach((key) => {
      const to = value(key, key in vars ? vars[key] : (key === 'opacity' ? 1 : 0), nodes);
      out[nameOf(key, nodes)] = key in from ? { from: value(key, from[key], nodes), to } : to;
    });
    const each = typeof vars.stagger === 'object' ? vars.stagger.each ?? (vars.stagger.amount || 0) / Math.max(1, nodes.length - 1) : vars.stagger || 0;
    const origin = { start: 'first', end: 'last', center: 'center' }[vars.stagger?.from] ?? vars.stagger?.from ?? 'first';
    out.delay = each ? A().stagger(each * 1000, { start: (vars.delay || 0) * 1000, from: origin }) : (vars.delay || 0) * 1000;
    if (vars.onStart) out.onBegin = () => vars.onStart();
    if (vars.onUpdate) out.onUpdate = () => vars.onUpdate();
    out.onComplete = () => { if (vars.clearProps) clear(nodes, vars.clearProps); vars.onComplete?.(); };
    if (vars.overwrite === true) A().utils.remove(nodes);
    return out;
  }
  /* clearProps. Anime.js keeps its own record of each node's transform functions and
   * repaints the whole record on the next transform tween, so the record goes too. The
   * record is a private symbol (still so in 5.0.0-beta.2); its only public route,
   * utils.cleanInlineStyles(animation), clears one animation's tweens, not a node.
   * scripts/__tests__/anime-engine.test.js fails if the record moves. */
  function clear(nodes, spec) {
    const names = spec === true || spec === 'all' ? null : String(spec).split(',').map((name) => name.trim());
    nodes.forEach((node) => {
      if (!(node instanceof Element)) return;
      if (!names) node.removeAttribute('style');
      else names.forEach((name) => node.style.removeProperty(TRANSFORM.has(name) ? 'transform' : name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())));
      if (!names || names.some((name) => TRANSFORM.has(name))) clearRecord(node);
    });
  }
  // Only Anime's record: a Symbol-keyed object whose keys are all transform functions.
  const clearRecord = (node) => Object.getOwnPropertySymbols(node).forEach((key) => { const record = node[key]; const props = record && typeof record === 'object' ? Object.keys(record) : []; if (props.length && props.every((prop) => RECORD.test(prop))) props.forEach((prop) => delete record[prop]); });
  /* kill() and isActive() on an Anime.js animation or timeline. */
  const handle = (animation, extra = {}) => Object.assign(extra, { animation, kill: () => animation.cancel(), isActive: () => !animation.paused && !animation.completed && !animation.cancelled });
  function tween(targets, from, vars) {
    const nodes = list(targets);
    // No targets (an optional role cleared): the tween still takes its time, so callbacks keep their order.
    return handle(nodes.length ? A().animate(nodes, params(vars, nodes, from || {})) : A().animate({ t: 0 }, { t: 1, duration: (vars.duration ?? .5) * 1000, delay: (vars.delay || 0) * 1000, onComplete: () => vars.onComplete?.() }));
  }
  /* Timeline positions: seconds, "<" (previous start), ">" (previous end), "+=0.2", labels. */
  const at = (position) => {
    if (position === undefined || typeof position === 'number') return position === undefined ? undefined : position * 1000;
    const ms = String(position).replace(/(^|[<>=])(-?\d*\.?\d+)$/, (all, lead, n) => lead + parseFloat(n) * 1000);
    const match = /^([<>])([+-]=)?(-?[\d.]*)$/.exec(ms);
    if (!match) return ms;
    const offset = match[3] ? (match[2] || (match[3].startsWith('-') ? '-=' : '+=')) + match[3].replace('-', '') : '';
    return (match[1] === '<' ? '<<' : '<') + offset;
  };
  function timeline(vars = {}) {
    const tl = A().createTimeline({ delay: (vars.delay || 0) * 1000, onComplete: () => vars.onComplete?.() });
    const add = (targets, from, v, position) => { const nodes = list(targets); if (nodes.length) tl.add(nodes, params({ ...vars.defaults, ...v }, nodes, from || {}), at(position)); return wrapper; };
    const wrapper = handle(tl, {
      to: (targets, v, position) => add(targets, null, v, position),
      fromTo: (targets, from, v, position) => add(targets, from, v, position),
      set: (targets, v, position) => add(targets, null, { ...v, duration: 0 }, position),
      addLabel: (name, position) => { tl.label(name, at(position)); return wrapper; },
    });
    return wrapper;
  }
  /* An endless linear run between two values (the marquee). Anime's speed cannot go
   * negative, so a negative rate plays the loop in reverse(), which wraps like forward
   * play. phase is the visual position, 0 to 1, whichever way the loop is running. */
  function loop(target, { from, to, duration }) {
    const nodes = list(target);
    const props = {};
    Object.keys(to).forEach((key) => { props[nameOf(key, nodes)] = { from: value(key, from[key], nodes), to: value(key, to[key], nodes) }; });
    const animation = A().animate(nodes, { ...props, duration: duration * 1000, ease: 'linear', loop: true, composition: 'replace' });
    const wrap = (value) => ((value % 1) + 1) % 1;
    return handle(animation, {
      // Anime reads iterationProgress as rendered but sets it as clock time, which runs
      // mirrored while reversed.
      get phase() { return animation.iterationProgress; },
      set phase(value) { animation.iterationProgress = animation.reversed ? 1 - wrap(value) : wrap(value); },
      rate(value) {
        if (value < 0 !== animation.reversed) { const paused = animation.paused; if (value < 0) animation.reverse(); else animation.play(); if (paused) animation.pause(); }
        animation.speed = Math.max(Math.abs(value), 1e-6);
      },
      play() { animation.resume(); },
      pause() { animation.pause(); },
    });
  }
  /* quickTo: each call retargets one eased value from wherever it is now. */
  function quickTo(target, key, vars = {}) {
    let current = null;
    return {
      to: (next) => { current = A().animate(target, { [key]: next, duration: (vars.duration ?? .5) * 1000, ease: ease(vars.ease), composition: 'replace', onUpdate: () => vars.onUpdate?.() }); },
      stop: () => current?.pause(),
      kill: () => { current?.cancel(); current = null; },
    };
  }
  function set(targets, vars) {
    const nodes = list(targets);
    const props = {};
    Object.keys(vars).filter((key) => !RESERVED.has(key)).forEach((key) => { props[nameOf(key, nodes)] = value(key, vars[key], nodes); });
    if (nodes.length && Object.keys(props).length) A().utils.set(nodes, props);
    if (vars.clearProps) clear(nodes, vars.clearProps);
  }
  const live = new Set();
  /* A scroll link (trigger, start, end, onUpdate, onRefresh; refresh, kill) on
   * Anime's onScroll. Anime measures the element and follows the scroll and resizes;
   * start/end ('top top', '+=800', a number or a function) become absolute scroll
   * positions, given to Anime as numbers.
   * onScroll reports nothing for a scroll that jumps over the whole range (Enter page,
   * the End key, an anchor), so a passive listener settles that case on the end reached. */
  function scroll(vars) {
    const node = list(vars.trigger)[0] || document.body;
    const edge = (value, size) => ({ top: 0, center: size / 2, bottom: size }[value] ?? (String(value).endsWith('%') ? parseFloat(value) / 100 * size : parseFloat(value) || 0));
    const place = (spec, top, height, from) => {
      const value = typeof spec === 'function' ? spec() : spec;
      if (typeof value === 'number') return value;
      const relative = /^([+-])=(-?[\d.]+)$/.exec(value);
      if (relative) return from + (relative[1] === '-' ? -1 : 1) * parseFloat(relative[2]);
      const [own = 'top', view = 'bottom'] = String(value).split(/\s+/);
      return top + edge(own, height) - edge(view, window.innerHeight);
    };
    const bounds = (observer) => {
      const container = observer.container;
      const rect = node.getBoundingClientRect();
      const top = rect.top + container.scrollY - container.top;
      const start = place(vars.start ?? 'top bottom', top, rect.height, 0);
      return { top, start, end: place(vars.end ?? 'bottom top', top, rect.height, start) };
    };
    let last = null;
    const update = () => { if (handle.progress !== last) { last = handle.progress; vars.onUpdate?.(handle); } };
    const observer = A().onScroll({
      target: node,
      enter: (self) => { const b = bounds(self); return { target: 0, container: b.top - b.start }; },
      leave: (self) => { const b = bounds(self); return { target: 0, container: b.top - b.end }; },
      onUpdate: update, onResize: () => vars.onRefresh?.(handle),
    });
    const jump = () => { if (!observer.isInView) update(); };
    const handle = {
      trigger: node, observer,
      get progress() { return observer.progress; },
      get start() { return observer.offsetStart; },
      get end() { return observer.offsetEnd; },
      refresh() { observer.refresh(); vars.onRefresh?.(handle); },
      kill() { window.removeEventListener('scroll', jump); observer.revert(); live.delete(handle); },
    };
    // Measured now, so the caller can draw its first frame; onScroll alone waits a frame.
    observer.target = node;
    observer.refresh();
    window.addEventListener('scroll', jump, { passive: true });
    live.add(handle);
    return handle;
  }
  return {
    ready: () => Boolean(window.patternpasteAnime && window.patternpasteAnime.animate),
    canScroll: () => Boolean(window.patternpasteAnime && window.patternpasteAnime.onScroll),
    scroll,
    // The live scroll handles, for checks: which sections still follow the scroll.
    scrolls: () => [...live],
    // A mount's context: what is made inside it is reverted with it, each element back to
    // its inline style before the first set or animation (the runtime's set() runs inside).
    context: (root) => { const scope = A().createScope({ root }); return { add: (fn) => scope.execute(fn), revert: () => scope.revert() }; },
    to: (targets, vars) => tween(targets, null, vars),
    fromTo: (targets, from, vars) => tween(targets, from, vars),
    timeline, set, loop, quickTo,
    killTweensOf: (targets) => { const nodes = list(targets); if (nodes.length) A().utils.remove(nodes); },
  };
})();

function mount(root) {
  if (!root || !root.classList) return null;
  if (root.patternpasteDesigned) return root.patternpasteDesigned;
  const kind = [...initializers.keys()].find((name) => root.classList.contains('patternpaste-designed-' + name));
  if (!kind) return null;
  const removers = [];
  const settlers = [];
  const tracked = new Map();
  const engine = animeEngine;
  const context = engine.ready() ? engine.context(root) : null;
  const instance = ++nextId;
  let destroyed = false;

  const on = (node, event, listener, options) => {
    node.addEventListener(event, listener, options);
    removers.push(() => node.removeEventListener(event, listener, options));
  };
  const onDestroy = (fn) => removers.push(fn);
  /* May I animate right now? Read at every call: motion attribute, the engine and the
   * reduced-motion query all change while the page is open. */
  const motionAllowed = () => root.dataset.motion !== 'false' && !reduced.matches;
  const canAnimate = () => Boolean(context && engine.ready() && motionAllowed());
  const onSettle = (fn) => settlers.push(fn);
  const settle = () => {
    tracked.forEach((targets, tween) => { tween.kill(); if (engine.ready()) engine.set(targets, { clearProps: 'opacity,transform' }); });
    tracked.clear();
    settlers.forEach((fn) => fn());
  };

  function animate(targets, options = {}) {
    if (!canAnimate()) return;
    tracked.forEach((ignored, tween) => { if (!tween.isActive()) tracked.delete(tween); });
    const from = options.from || { opacity: .35, y: 12 };
    const to = { duration: .42, stagger: .035, ease: 'power2.out', ...options.to };
    Object.keys(from).forEach((key) => { if (!(key in to)) to[key] = key === 'opacity' ? 1 : 0; });
    to.clearProps = options.clearProps || 'opacity,transform';
    context.add(() => {
      engine.killTweensOf(targets);
      tracked.set(engine.fromTo(targets, from, to), targets);
    });
  }

  /* A tween or timeline of the kind's own, inside the section's context.
   * Both answer null when animating is not allowed, so the caller settles instead. */
  function tween(targets, vars) {
    if (!canAnimate()) return null;
    let created = null;
    context.add(() => { created = engine.to(targets, vars); });
    return created;
  }
  function timeline(vars) {
    if (!canAnimate()) return null;
    let created = null;
    context.add(() => { created = engine.timeline(vars); });
    return created;
  }
  // Inside the mount's context, so teardown also undoes a set(): Anime's scope reverts
  // only what was made inside it (a set before a tween otherwise survived destroy).
  const set = (targets, vars) => { if (!engine.ready()) return; if (context) context.add(() => engine.set(targets, vars)); else engine.set(targets, vars); };

  const readyClass = (name) => {
    root.classList.add(name);
    onDestroy(() => root.classList.remove(name));
  };

  /* One role="status" per section, announcing the finished result. */
  function status(options = {}) {
    const node = document.createElement(options.tag || 'span');
    if (options.className) node.className = options.className;
    node.id = `patternpaste-${kind}-status-${instance}`;
    node.setAttribute('role', 'status');
    node.setAttribute('aria-live', 'polite');
    return node;
  }

  function keyboard(container, orientation, length, current, go) {
    const back = orientation === 'vertical' ? ['ArrowUp'] : orientation === 'both' ? ['ArrowLeft', 'ArrowUp'] : ['ArrowLeft'];
    const forward = orientation === 'vertical' ? ['ArrowDown'] : orientation === 'both' ? ['ArrowRight', 'ArrowDown'] : ['ArrowRight'];
    on(container, 'keydown', (event) => {
      if (event.key === 'Home') go(0);
      else if (event.key === 'End') go(length() - 1);
      else if (back.includes(event.key)) go(current() - 1);
      else if (forward.includes(event.key)) go(current() + 1);
      else return;
      event.preventDefault();
    });
  }

  function build(container, count, content) {
    return Array.from({ length: count }, (ignored, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      content(button, index);
      container.append(button);
      return button;
    });
  }

  /* ctx: the core names, then each pinned feature. A feature is extended once per
   * mount, its requires first; a name already on ctx is never redefined. A module's
   * create() receives exactly these internals and nothing else. */
  const ctx = { on, onDestroy, onSettle, motionAllowed, canAnimate, animate, tween, timeline, set, settle, readyClass, status, instance, extend };
  const internals = Object.freeze({ root, kind, instance, engine, context, reduced, isDestroyed: () => destroyed, wrapIndex, keyboard, build, ctx });
  const extended = new Set();
  function extend(feature) {
    const key = `${feature.name}@${feature.version}`;
    if (extended.has(key)) return ctx;
    extended.add(key);
    (feature.requires || []).forEach((required) => extend(required));
    const provided = feature.create(internals);
    Object.keys(provided).forEach((name) => {
      if (Object.hasOwn(ctx, name)) throw new Error(`patternpaste: ${key} redefines ${name}`);
      ctx[name] = provided[name];
    });
    return ctx;
  }
  const { features, init } = initializers.get(kind);
  features.forEach((feature) => extend(feature));

  const api = init(root, ctx);
  if (api === null) { context?.revert(); return null; }
  const section = api || {};
  on(reduced, 'change', () => { if (reduced.matches) settle(); });
  section.destroy = () => {
    destroyed = true;
    settle();
    removers.forEach((remove) => remove());
    context?.revert();
    delete root.patternpasteDesigned;
  };
  root.patternpasteDesigned = section;
  return section;
}

function mountAll(scope) {
  (scope || document).querySelectorAll('.patternpaste-designed').forEach(mount);
}

/* register(kind, features, init): features are the default exports of the modules
 * the view imports, and those import lines are the kind's pins. */
function register(kind, features, init) {
  if (!Array.isArray(features) || typeof init !== 'function') throw new TypeError(`patternpaste: register('${kind}', features, init)`);
  initializers.set(kind, { features, init });
  const ready = () => document.querySelectorAll('.patternpaste-designed-' + kind).forEach(mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true }); else ready();
}

const engine = animeEngine;
export { register, mount, mountAll, engine };

window.patternpasteDesignedRuntime = {
  register,
  mount,
  mountAll,
  // The adapter itself, for scripts/__tests__/anime-engine.test.js and the checks.
  engine: animeEngine,
};