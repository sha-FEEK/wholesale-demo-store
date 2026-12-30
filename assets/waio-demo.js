/* A demo section: one feature in its own panel. */
import { Panel, live, stopLive } from '@waio/panel';
import { loadFeature } from '@waio/loader';

export default async function demo(root) {
  const mountPoint = root.querySelector('[data-panel]');
  const id = root.dataset.featureId;
  await loadFeature(id, mountPoint.dataset);

  const panel = new Panel(mountPoint, id);
  const button = root.querySelector('.play[data-for]');
  if (button) {
    panel.btns.push(button);
    button.onclick = () => panel.toggle();
    panel.label();
  }

  return {
    panel,
    stopOthers: () => live && live !== panel && live.stop(),
    destroy: () => live === panel && stopLive(),
  };
}
