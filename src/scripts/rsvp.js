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
  status.textContent = '';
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
  status.textContent = '';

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
    comment: data.get('comment').trim(),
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
    status.scrollIntoView({ block: 'nearest' });
  } catch (error) {
    if (error instanceof RangeError) {
      report('error', `Для вибраних напоїв скоротіть коментар до ${error.message} символів.`);
    } else {
      report('error', error.message === 'invalid'
        ? 'Перевірте заповнені поля та спробуйте ще раз.'
        : 'Не вдалося підтвердити запис. Поля залишилися заповненими. Спробуйте надіслати ще раз.');
    }
    fields.disabled = false;
    submit.disabled = false;
    submit.textContent = 'Повторити надсилання';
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
