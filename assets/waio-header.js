/* Header: all-demos menu, reading progress, full screen, and hiding on scroll for small screens. */
import { toast } from '@waio/core';

let stop = null;

export default function header(root) {
  stop?.(); // the theme editor renders the header again after a change
  const events = new AbortController();
  const { signal } = events;
  stop = () => events.abort();

  const nav = root.closest('header');
  const menu = root.querySelector('#menu');
  const line = root.querySelector('#line');
  const floating = document.getElementById('floatInstall');
  const wide = matchMedia('(min-width:1001px)');

  let lastY = Math.max(0, scrollY);
  let down = false;
  let frame = 0;

  function update() {
    frame = 0;
    const y = Math.max(0, scrollY);
    const page = document.documentElement;
    const delta = y - lastY;
    if (Math.abs(delta) > 3) {
      down = delta > 0;
      lastY = y;
    }
    const hide = !wide.matches && down && y > 120 && !menu?.open && !nav.querySelector(':focus-visible');
    document.body.classList.toggle('nav-away', hide);
    if (floating) floating.hidden = !hide;
    if (line) line.style.transform = `scaleX(${y / Math.max(1, page.scrollHeight - innerHeight)})`;
  }

  addEventListener('scroll', () => (frame ||= requestAnimationFrame(update)), { passive: true, signal });
  addEventListener('resize', update, { passive: true, signal });
  nav.addEventListener(
    'focusin',
    () => {
      document.body.classList.remove('nav-away');
      if (floating) floating.hidden = true;
    },
    { signal }
  );

  if (menu) {
    document.addEventListener(
      'click',
      (event) => {
        const target = event.target;
        if (target.closest('[data-go], #menu a') || !target.closest('#menu')) menu.open = false;
      },
      { signal }
    );
    addEventListener('keydown', (event) => event.key === 'Escape' && (menu.open = false), { signal });
  }

  const expand = root.querySelector('#expandScreen');
  if (expand) {
    expand.hidden = !document.fullscreenEnabled;
    expand.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        toast('Use the full screen option in your browser menu.');
      }
    };
    document.addEventListener(
      'fullscreenchange',
      () => {
        const on = !!document.fullscreenElement;
        expand.setAttribute('aria-pressed', String(on));
        expand.title = on ? 'Exit full screen' : 'Full screen';
        expand.setAttribute('aria-label', on ? 'Exit full screen' : 'Enter full screen');
      },
      { signal }
    );
  }

  return { destroy: stop };
}
