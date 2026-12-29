/* Downloads one feature: its module, and its stylesheet when the page does not have it yet. */
import { by } from '@waio/core';

const styles = new Map();

function loadStyles(href) {
  if (!href) return null;
  if (!styles.has(href)) {
    const present = [...document.styleSheets].some((sheet) => sheet.href === new URL(href, location.href).href);
    styles.set(
      href,
      present
        ? null
        : new Promise((resolve) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.onload = link.onerror = resolve;
            document.head.append(link);
          })
    );
  }
  return styles.get(href);
}

/* The shared panel styles load without blocking the page; wait for them before drawing. */
const panelStyles = new Promise((resolve) => {
  const link = document.querySelector('[data-waio-panel-styles]');
  if (!link || link.sheet) return resolve();
  link.addEventListener('load', resolve);
  link.addEventListener('error', resolve);
});

/**
 * @param {string} id - The feature.
 * @param {DOMStringMap} data - The section's or block's data: article, voice, voiceQuick and styles URLs.
 */
export async function loadFeature(id, data) {
  await Promise.all([by(id) || import(`@waio/demo-${id}`), loadStyles(data.styles), panelStyles]);
  const feature = by(id);
  feature.article = data.article;
  feature.voice = { full: data.voice, quick: data.voiceQuick };
  return feature;
}
