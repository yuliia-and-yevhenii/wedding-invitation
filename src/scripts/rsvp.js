import { prepareRequest, submitRsvp } from '../lib/rsvp.mjs';

const form = document.querySelector('[data-rsvp]');
const name = form.elements.guestName;
const attendance = Array.from(form.querySelectorAll('[name="attendance"]'));
const drinks = form.querySelector('[data-drinks]');
const nameError = form.querySelector('#name-error');
const attendanceError = form.querySelector('#attendance-error');
const status = form.querySelector('[data-rsvp-status]');

const submit = form.querySelector('[data-rsvp-submit]');
const fields = form.querySelector('[data-rsvp-fields]');
const another = form.querySelector('[data-another]');
const endpoint = form.dataset.endpoint;
let pending;
let saved = false;

function report(state, message) {
  status.dataset.state = state;
  status.textContent = message;
  if (state === 'preview' || state === 'error') {
    status.scrollIntoView({ block: 'nearest' });
  }
}

function setError(error, message, fields) {
  error.textContent = message;
  error.hidden = !message;
  for (const field of fields) {
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
}

function updateDrinks() {
  const isAttending = form.elements.attendance.value === 'yes';
  drinks.hidden = !isAttending;
  drinks.disabled = !isAttending;

  if (!isAttending) {
    for (const input of drinks.querySelectorAll('input')) input.checked = false;
  }
}

form.addEventListener('input', (event) => {
  report('', '');
  if (endpoint) submit.textContent = 'Надіслати відповідь';
  if (event.target === name) setError(nameError, '', [name]);
  if (event.target.name === 'attendance') {
    setError(attendanceError, '', attendance);
    updateDrinks();
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled || saved) return;
  const names = name.value.trim().split(/\s+/u);
  const hasFullName = names.length >= 2 && names.every(part => /\p{L}/u.test(part));
  const hasAttendance = ['yes', 'no'].includes(form.elements.attendance.value);
  setError(nameError, hasFullName ? '' : 'Введіть ім’я та прізвище.', [name]);
  setError(attendanceError, hasAttendance ? '' : 'Оберіть відповідь про присутність.', attendance);
  report('', '');

  if (!hasFullName || !hasAttendance) {
    (hasFullName ? attendance[0] : name).focus();
    return;
  }

  if (!endpoint) {
    report('preview', 'Анкету заповнено правильно. Відповідь не надсилалася.');
    return;
  }

  const data = new FormData(form);
  const values = {
    guestName: data.get('guestName').trim(),
    attendance: data.get('attendance'),
    drinks: data.getAll('drinks'),
    website: data.get('website')
  };
  fields.disabled = true;
  submit.disabled = true;
  submit.textContent = 'Надсилаємо…';
  report('sending', 'Зачекайте на підтвердження.');
  try {
    pending = prepareRequest(values, pending);
    await submitRsvp(endpoint, pending);
    saved = true;
    pending = undefined;
    form.reset();
    fields.hidden = true;
    submit.hidden = true;
    another.hidden = false;
    report('saved', values.attendance === 'yes'
      ? 'Дякуємо! Відповідь збережено. До зустрічі на весіллі!'
      : 'Дякуємо, що повідомили. Вашу відповідь збережено.');
    status.tabIndex = -1;
    status.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'nearest' });
  } catch (error) {
    fields.disabled = false;
    submit.disabled = false;
    submit.textContent = 'Повторити надсилання';
    report('error', error.message === 'invalid'
      ? 'Не вдалося прийняти анкету. Перевірте дані або спробуйте ще раз пізніше.'
      : 'Не вдалося підтвердити запис. Поля залишилися заповненими. Спробуйте надіслати ще раз.');
  }
});

another.addEventListener('click', () => {
  saved = false;
  fields.hidden = false;
  fields.disabled = false;
  another.hidden = true;
  submit.hidden = false;
  submit.disabled = false;
  submit.textContent = 'Надіслати відповідь';
  report('', '');
  updateDrinks();
  name.focus();
});

updateDrinks();
submit.disabled = false;
