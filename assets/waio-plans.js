/* Plans: monthly or yearly prices, and the plan tabs on small screens. */
import { $, $$, esc } from '@waio/core';

export default function plans(root) {
  const cycle = $('#cycle', root);
  const tabs = $('#planTabs', root);

  if (cycle) {
    cycle.onclick = (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const yearly = button.dataset.y === '1';
      $$('button', cycle).forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      $$('[data-m]', root).forEach((amount) => {
        const [whole, cents] = (yearly ? amount.dataset.yr : amount.dataset.m).split('.');
        $('b', amount).textContent = whole;
        $('sup', amount).textContent = `.${cents}`;
        const billed = amount.parentNode.querySelector('.or');
        billed.hidden = !yearly;
        billed.innerHTML = `Billed $${esc(amount.dataset.t)} yearly · <b>${esc(cycle.dataset.saving)}</b>`;
        amount.classList.remove('price-enter');
        void amount.offsetWidth;
        amount.classList.add('price-enter');
      });
    };
  }

  tabs?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-plan]');
    if (!button) return;
    root.dataset.planSelected = button.dataset.plan;
    $$('[data-plan]', tabs).forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  });
}
