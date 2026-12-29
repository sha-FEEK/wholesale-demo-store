/* Hero: pick a product, a buyer and a discount, and see the price change. */
import { $, $$, calm } from '@waio/core';
import { panelOf } from '@waio/app';

/* The shop's own money format, such as "${{amount}}" or "{{amount_with_comma_separator}} €". */
function formatter(format) {
  const styles = {
    amount: [2, ',', '.'],
    amount_no_decimals: [0, ',', '.'],
    amount_with_comma_separator: [2, '.', ','],
    amount_no_decimals_with_comma_separator: [0, '.', ','],
    amount_with_apostrophe_separator: [2, "'", '.'],
    amount_no_decimals_with_space_separator: [0, ' ', ','],
    amount_with_space_separator: [2, ' ', ','],
    amount_with_period_and_space_separator: [2, ' ', '.'],
  };
  return (value) =>
    format.replace(/{{\s*(\w+)\s*}}/, (_, name) => {
      const [digits, thousands, decimal] = styles[name] || styles.amount;
      const [whole, cents] = value.toFixed(digits).split('.');
      return whole.replace(/\B(?=(\d{3})+$)/g, thousands) + (cents ? decimal + cents : '');
    });
}

export default function hero(root) {
  const chooser = $('.hero-choose', root);
  if (!chooser) return; // no products in the section
  const products = $$('button', chooser).map((button) => ({
    key: button.dataset.p,
    name: button.dataset.name,
    price: Number(button.dataset.price) / 100,
    money: formatter(button.dataset.moneyFormat || '${{amount}}'),
    image: button.dataset.image,
  }));
  if (!products.length) return;

  const slider = $('#heroRate', root);
  const tip = $('#hTip', root);
  const price = $('#hPrice', root);
  const min = Number(slider.min);
  const max = Number(slider.max);
  const state = { key: products[0].key, wholesale: false, percent: Number(slider.value), adjusted: false };

  const at = ({ price, money }) => money(state.wholesale ? price * (1 - state.percent / 100) : price);

  function flash() {
    if (calm) return;
    for (const element of [$('.spot[aria-pressed=true] .spot-label', root), price, tip]) {
      element?.animate(
        [
          { opacity: 0.55, translate: '0 5px' },
          { opacity: 1, translate: '0 -2px', offset: 0.65 },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 340, easing: 'ease-out' }
      );
    }
  }

  function draw() {
    const product = products.find((item) => item.key === state.key);
    const image = $('#hImg', root);
    if (image.getAttribute('src') !== product.image) image.src = product.image;
    image.alt = product.name;
    $('#hName', root).textContent = product.name;
    $$('#hSeg button', root).forEach((button) =>
      button.setAttribute('aria-pressed', String((button.dataset.buyer === 'wholesale') === state.wholesale))
    );
    $$('[data-p]', root).forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.p === state.key))
    );
    tip.textContent = state.wholesale
      ? `You save ${product.money((product.price * state.percent) / 100)} per item`
      : `Try Wholesale for ${state.percent}% off`;
    tip.classList.toggle('won', state.wholesale);
    $('#rateValue', root).textContent = `${state.percent}%`;
    slider.style.setProperty('--progress', `${((state.percent - min) / (max - min)) * 100}%`);
    slider.setAttribute('aria-valuetext', `${state.percent} percent off`);
    $('.shot', root).classList.toggle('wholesale-on', state.wholesale);
    $$('.spot', root).forEach((spot) => {
      const item = products.find((entry) => entry.key === spot.dataset.p);
      $('strong', spot).textContent = at(item);
    });

    const now = document.createElement('b');
    now.textContent = at(product);
    price.replaceChildren(now);
    if (state.wholesale) {
      now.className = 'off';
      const was = document.createElement('s');
      was.textContent = product.money(product.price);
      price.append(was);
    }
    if (document.activeElement === slider) return;
    price.classList.remove('price-enter');
    void price.offsetWidth;
    price.classList.add('price-enter');
  }

  slider.oninput = () => {
    Object.assign(state, { percent: slider.valueAsNumber, adjusted: true, wholesale: true });
    draw();
  };
  slider.onchange = flash;

  $('#hSeg', root).onclick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const before = state.wholesale;
    state.wholesale = button.dataset.buyer === 'wholesale';
    draw();
    if (before !== state.wholesale) flash();
  };

  $$('[data-p]', root).forEach((button) => {
    button.onclick = () => {
      const changed = state.key !== button.dataset.p;
      state.key = button.dataset.p;
      draw();
      if (changed) flash();
    };
  });

  /* Carry the chosen discount and buyer into the wholesale pricing demo. */
  $('a.try', root)?.addEventListener('click', async () => {
    const { wholesale, percent, adjusted } = state;
    const pricing = await panelOf('pricing');
    if (!pricing) return;
    pricing.stop();
    if (adjusted && wholesale) {
      Object.assign(pricing.s, { who: 'tag', tag: 'wholesale', pr: 'all', m: 'pct', pct: percent });
      pricing.f.apply(pricing.s);
      pricing.saved = true;
      pricing.did.add('save');
      state.adjusted = false;
    }
    pricing.s.view = wholesale ? 'tag' : 'guest';
    pricing.draw();
  });

  draw();
}
