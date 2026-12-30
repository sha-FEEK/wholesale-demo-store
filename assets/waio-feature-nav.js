/* "Explore all features": the cards use data-go; the list opens a feature when it changes. */
import { goto } from '@waio/app';

export default function featureNav(root) {
  // Mark the feature the toolbox opens with; the toolbox keeps this up to date once it has started.
  const open = document.querySelector('[data-toolbox-picker]')?.value;
  root.querySelectorAll('[data-feature-card]').forEach((card) => {
    card.setAttribute('aria-current', String(card.dataset.go === open));
  });

  const list = root.querySelector('[data-more-picker]');
  if (!list) return;
  list.onchange = () => list.value && goto(list.value);
}
