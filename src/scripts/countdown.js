import { countdownParts } from '../lib/countdown.mjs';

const timer = document.querySelector('[data-countdown]');
const ended = document.querySelector('[data-countdown-ended]');
const target = Number(timer.dataset.countdown);
const pluralRules = new Intl.PluralRules('uk');
const words = {
  days: { one: 'день', few: 'дні', many: 'днів' },
  hours: { one: 'година', few: 'години', many: 'годин' },
  minutes: { one: 'хвилина', few: 'хвилини', many: 'хвилин' },
  seconds: { one: 'секунда', few: 'секунди', many: 'секунд' },
};
const units = Array.from(timer.querySelectorAll('[data-unit]'), (number) => ({
  key: number.dataset.unit,
  number,
  label: number.previousElementSibling,
}));
let timeout;

function update() {
  window.clearTimeout(timeout);
  const now = Date.now();
  const parts = countdownParts(target, now);

  for (const { key, number, label } of units) {
    const value = parts[key];
    number.textContent = String(value).padStart(2, '0');
    label.textContent = words[key][pluralRules.select(value)] ?? words[key].many;
  }

  ended.hidden = now < target;
  if (now < target) timeout = window.setTimeout(update, 1000 - (now % 1000));
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') update();
});
window.addEventListener('pageshow', update);
update();
