/*
 * Wholesale demo: entry point.
 *
 * Every section root carries data-waio="<name>". Its module is imported when the section
 * comes near the viewport, so a visitor only downloads the code of the blocks they reach.
 */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const loaders = {
  header: () => import('@waio/header'),
  hero: () => import('@waio/hero'),
  demo: () => import('@waio/demo'),
  toolbox: () => import('@waio/toolbox'),
  'feature-nav': () => import('@waio/feature-nav'),
  plans: () => import('@waio/plans'),
};

/** @type {WeakMap<Element, Promise<any>>} */
const pending = new WeakMap();
/** @type {WeakMap<Element, any>} */
const mounted = new WeakMap();

/** Import a section's module and start it. Safe to call more than once. */
export function mount(root) {
  if (!pending.has(root)) {
    watcher.unobserve(root);
    const started = loaders[root.dataset.waio]()
      .then((module) => module.default(root))
      .then((instance) => {
        mounted.set(root, instance);
        reveal(root);
        return instance;
      })
      .catch((error) => {
        pending.delete(root); // let the next interaction try again
        console.error(`[waio] ${root.dataset.waio} could not start`, error);
      });
    pending.set(root, started);
  }
  return pending.get(root);
}

const watcher = new IntersectionObserver(
  (entries) => entries.forEach((entry) => entry.isIntersecting && mount(entry.target)),
  { rootMargin: '600px 0px' }
);

/* ---------- finding a demo ---------- */

/** The section that shows a feature: its own demo section, or the toolbox that lists it. */
function homeOf(id) {
  if (!id) return null;
  const key = CSS.escape(id);
  return (
    document.querySelector(`[data-waio="demo"][data-feature-id="${key}"]`) ||
    document.querySelector(`[data-toolbox-picker] option[value="${key}"]`)?.closest('[data-waio]') ||
    null
  );
}

/** Start every section above a target first, so nothing moves while the page scrolls to it. */
function mountUpTo(target) {
  const above = [...document.querySelectorAll('[data-waio]')].filter(
    (root) =>
      root === target ||
      root.contains(target) ||
      root.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING
  );
  return Promise.all(above.map(mount));
}

async function scrollToElement(target) {
  await mountUpTo(target);
  target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
}

/** Open a feature, and play its guided demo if asked. */
export function goto(id, play = false) {
  const root = homeOf(id);
  if (!root) return;

  const show = async (instance) => {
    if (!instance) return;
    // Playing must start inside the visitor's click where possible, or browsers block the sound.
    const opening = instance.show?.(id);
    if (opening) await opening;
    instance.stopOthers();
    if (play) instance.panel.play();
    else await scrollToElement(root);
  };

  const ready = mounted.get(root);
  return ready ? show(ready) : mount(root).then(show);
}

/** The running panel of a feature that has its own section, if there is one. */
export const panelOf = async (id) => {
  const root = document.querySelector(`[data-waio="demo"][data-feature-id="${CSS.escape(id)}"]`);
  return root ? (await mount(root))?.panel : null;
};

/* ---------- arrival motion ---------- */

let revealed = 0;
const arrivals = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('scroll-arrived');
      arrivals.unobserve(entry.target);
    }),
  { threshold: 0.08 }
);

function reveal(root) {
  if (calm) return;
  root.querySelectorAll('.top, .stage, .feature-nav, .cards .card').forEach((element) => {
    if (element.dataset.revealStyle) return;
    element.dataset.revealStyle = String(revealed++ % 4);
    arrivals.observe(element);
  });
}

/* ---------- page events ---------- */

document.addEventListener('click', (event) => {
  const target = /** @type {Element} */ (event.target);

  const opener = target.closest('[data-go]');
  if (opener) {
    goto(opener.dataset.go, opener.hasAttribute('data-go-play'));
    return;
  }

  const anchor = target.closest('a[href^="#"]');
  const hash = anchor?.getAttribute('href').slice(1);
  if (!hash || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (hash === 'top') {
    // The main element starts below the header, so a plain jump would stop short of the top.
    event.preventDefault();
    history.pushState(null, '', location.pathname + location.search);
    scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    return;
  }
  const section = document.getElementById(hash);
  if (section || homeOf(hash)) {
    event.preventDefault();
    history.pushState(null, '', `#${hash}`);
    section ? scrollToElement(section) : goto(hash);
  }
});

/* Have the demo's code ready by the time a pointer that is over the button is pressed. */
const prepare = (event) => {
  const opener = event.target.closest?.('[data-go]');
  const root = opener && homeOf(opener.dataset.go);
  if (root) mount(root).then((instance) => instance?.prepare?.(opener.dataset.go));
};
document.addEventListener('pointerover', prepare, { passive: true });
document.addEventListener('focusin', prepare);

function openHash() {
  let hash = location.hash.slice(1);
  try {
    hash = decodeURIComponent(hash);
  } catch {
    return; // not a link of ours
  }
  if (!hash || hash === 'top') return;
  const section = document.getElementById(hash);
  if (section) scrollToElement(section);
  else goto(hash);
}
addEventListener('hashchange', openHash);

/* ---------- start ---------- */

const start = (scope, eager) =>
  scope.querySelectorAll('[data-waio]').forEach((root) => (eager ? mount(root) : watcher.observe(root)));

start(document, false);
openHash();

/* The theme editor swaps section markup in place. */
if (window.Shopify?.designMode) {
  document.addEventListener('shopify:section:load', (event) => start(event.target, true));
  document.addEventListener('shopify:section:unload', (event) => {
    event.target.querySelectorAll('[data-waio]').forEach((root) => mounted.get(root)?.destroy?.());
  });
  document.addEventListener('shopify:block:select', (event) => {
    const option = event.target.closest?.('[data-toolbox-picker] option');
    if (option) goto(option.value);
  });
}
