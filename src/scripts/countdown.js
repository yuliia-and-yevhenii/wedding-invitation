import { countdownParts } from '../lib/countdown.mjs';

const timer = document.querySelector('[data-countdown]');
const heading = document.querySelector('#countdown-title');
const initialHeading = heading.textContent;
const dayEnd = Number(timer.dataset.dayEnd);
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
  label: number.nextElementSibling,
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

  if (now < target) {
    if (heading.textContent !== initialHeading) heading.textContent = initialHeading;
    timeout = window.setTimeout(update, 1000 - (now % 1000));
  } else if (now < dayEnd) {
    heading.textContent = 'Сьогодні наш день!';
    timeout = window.setTimeout(update, dayEnd - now);
  } else {
    heading.textContent = 'Дякуємо, що були з нами!';
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') update();
});
window.addEventListener('pageshow', update);
update();
