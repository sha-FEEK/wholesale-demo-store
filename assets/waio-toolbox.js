/* The toolbox: one panel that shows whichever feature is picked. Features are downloaded when opened. */
import { $, $$, by, esc } from '@waio/core';
import { Panel, live, stopLive } from '@waio/panel';
import { loadFeature } from '@waio/loader';

export default async function toolbox(root) {
  const picker = $('[data-toolbox-picker]', root);
  const optionOf = (id) => [...picker.options].find((option) => option.value === id);
  const load = (id) => loadFeature(id, optionOf(id).dataset);

  const first = root.dataset.openFeature || picker.value;
  if (!optionOf(first)) return null;
  await load(first);
  const panel = new Panel($('[data-panel]', root), first);

  const head = () => {
    const { name, plan, description } = optionOf(panel.id).dataset;
    $('.fh', root).innerHTML = `<h3>${esc(name)}</h3><span class="plan">${esc(plan)}</span><p>${esc(description)}</p>`;
    picker.value = panel.id;
    root.dataset.openFeature = panel.id;
    // The feature cards and the "more features" list mirror what is open here.
    $$('[data-feature-card]').forEach((card) =>
      card.setAttribute('aria-current', String(card.dataset.go === panel.id))
    );
    $$('[data-more-picker]').forEach((list) => {
      list.value = [...list.options].some((option) => option.value === panel.id) ? panel.id : '';
    });
  };
  panel.onopen = head;
  head();

  const button = $('.play[data-for]', root);
  if (button) {
    panel.btns.push(button);
    button.onclick = () => panel.toggle();
    panel.label();
  }

  let wanted = first;
  /* Returns a promise only when the feature still has to be downloaded. */
  const show = (id) => {
    wanted = id;
    if (panel.id === id) return;
    if (by(id)?.voice) return void panel.open(id);
    return load(id).then(() => {
      if (wanted === id && panel.id !== id) panel.open(id);
    });
  };

  picker.onchange = () => {
    stopLive();
    show(picker.value);
  };

  return {
    panel,
    show,
    prepare: load,
    stopOthers: () => live && live !== panel && live.stop(),
    destroy: () => live === panel && stopLive(),
  };
}
